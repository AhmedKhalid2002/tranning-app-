import { Lucia } from 'lucia';
import { BetterSqlite3Adapter } from '@lucia-auth/adapter-sqlite';
import db from './db';
import { cookies } from 'next/headers';
const adapter = new BetterSqlite3Adapter(db, {
  user: 'users',
  session: 'sessions',
}); // وظيفتها للتحكم في قاعدة البيانات للمستخدمين والجلسات والمصادقات بواسطة BetterSqlite3Adapter
const lucia = new Lucia(adapter, {
  sessionCookie: {
    expires: false,
    attributes:{
      secure: process.env.NODE_ENV === 'production',
    }
  },
});

export async function createAuthSession(userId) {
  const session = await lucia.createSession(userId, {});
  const sessionCookie = lucia.createSessionCookie(session);
  await cookies().set(
    sessionCookie.name,
    sessionCookie.value,
    sessionCookie.attributes,
  );
  return session;
}
