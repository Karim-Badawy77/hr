import 'dotenv/config';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { User } from '../src/models/auth.js';
import { hashPassword, normalizeUsername, validPassword, validUsername } from '../src/services/passwords.js';

async function promptPassword() {
  if (!process.stdin.isTTY) throw new Error('Run this command from an interactive terminal.');
  const muted = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const prompt = createInterface({ input: process.stdin, output: muted, terminal: true });
  const cancelled = new AbortController();
  prompt.on('SIGINT', () => cancelled.abort());
  async function ask(label) {
    process.stdout.write(label);
    try { return await prompt.question('', { signal: cancelled.signal }); }
    finally { process.stdout.write('\n'); }
  }
  try {
    const password = await ask('New password (hidden): ');
    if (!validPassword(password)) throw new Error('Use at least 8 characters and at most 1024 UTF-8 bytes.');
    if (password !== await ask('Confirm password (hidden): ')) throw new Error('Passwords do not match.');
    return password;
  } finally {
    prompt.close();
  }
}

export async function manageUser(action) {
  try {
    const username = normalizeUsername(process.argv[2]);
    if (!validUsername(username) || process.argv.length !== 3) {
      throw new Error('Usage: npm run user:' + action + ' -- <username>');
    }
    const passwordHash = await hashPassword(await promptPassword());
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/military_hr');
    const credentials = { passwordHash, credentialVersion: randomUUID() };
    if (action === 'create') {
      await User.init();
      await User.create({ username, ...credentials });
      console.log('User created.');
    } else {
      const result = await User.updateOne({ username }, { $set: credentials });
      if (!result.matchedCount) throw new Error('User not found.');
      console.log('Password changed. Existing sessions are no longer valid.');
    }
  } catch (error) {
    const message = error.code === 11000 ? 'Username already exists.' : error.message;
    console.error(message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

