-- Create chats table
CREATE TABLE chats (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create messages table
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id UUID REFERENCES chats(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'model')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Enable RLS
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Create policies for chats
CREATE POLICY "Users can view their own chats"
ON chats FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own chats"
ON chats FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chats"
ON chats FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own chats"
ON chats FOR DELETE
USING (auth.uid() = user_id);

-- Create policies for messages
CREATE POLICY "Users can view messages for their chats"
ON messages FOR SELECT
USING (
  chat_id IN (
    SELECT id FROM chats WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can insert messages for their chats"
ON messages FOR INSERT
WITH CHECK (
  chat_id IN (
    SELECT id FROM chats WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can update messages for their chats"
ON messages FOR UPDATE
USING (
  chat_id IN (
    SELECT id FROM chats WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete messages for their chats"
ON messages FOR DELETE
USING (
  chat_id IN (
    SELECT id FROM chats WHERE user_id = auth.uid()
  )
);
