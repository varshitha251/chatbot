import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const router = Router();

const chatSchema = z.object({
  chatId: z.string().uuid(),
  message: z.string().min(1),
});

const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      res.status(401).json({ error: 'Missing authorization header' });
      return;
    }

    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid request body', details: parsed.error });
      return;
    }

    const { chatId, message } = parsed.data;

    // Initialize Supabase client with the user's JWT to respect RLS
    const supabaseUrl = process.env.SUPABASE_URL || '';
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: { Authorization: authHeader },
      },
    });

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Insert user message
    const { error: insertUserMsgError } = await supabase
      .from('messages')
      .insert({
        chat_id: chatId,
        role: 'user',
        content: message
      });

    if (insertUserMsgError) {
      console.error('Error inserting user message:', insertUserMsgError);
      res.status(500).json({ error: 'Failed to save message' });
      return;
    }

    // Fetch chat history for Gemini context
    const { data: history, error: historyError } = await supabase
      .from('messages')
      .select('role, content')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true });

    if (historyError) {
      console.error('Error fetching history:', historyError);
      res.status(500).json({ error: 'Failed to fetch history' });
      return;
    }

    // Prepare history for Gemini
    // We omit the very last message since it's the one we just inserted and will send as the prompt
    // Wait, the new API (`@google/genai`) expects `contents` for history.
    // Let's build the chat session.
    
    // We can just send the entire history minus the last message to startChat, then sendMessage.
    // Or we can just send the whole history including the new message as the `contents` array to `generateContent`.
    
    const contents = history.map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    // Call Gemini
    const response = await genai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
    });

    const aiMessageText = response.text || "I'm sorry, I couldn't generate a response.";

    // Save AI response
    const { data: aiMessage, error: insertAiMsgError } = await supabase
      .from('messages')
      .insert({
        chat_id: chatId,
        role: 'model',
        content: aiMessageText
      })
      .select()
      .single();

    if (insertAiMsgError) {
      console.error('Error inserting AI message:', insertAiMsgError);
      res.status(500).json({ error: 'Failed to save AI response' });
      return;
    }

    res.json(aiMessage);
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
