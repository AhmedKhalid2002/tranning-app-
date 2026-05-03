'use server';

import { hashUserPassword, verifyPassword } from '@/lib/hash';
import { createAuthSession } from '@/lib/lucia';
import { createUser, getUser } from '@/lib/user';
import { redirect } from 'next/navigation';

export async function signup(prevState, formData) {
  const email = formData.get('email');
  const password = formData.get('password');

  let errors = {};

  if (!email.includes('@')) {
    errors.email = 'Invalid email';
  }

  if (password.trim().length < 8) {
    errors.password = 'Password must be at least 8 characters';
  }

  if (Object.keys(errors).length > 0) {
    return {
      errors,
    };
  }

  //   store data in database
  const hashPassword = hashUserPassword(password);

  try {
    const userId = createUser(email, hashPassword);
    await createAuthSession(userId);
    redirect('/training');
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return {
        errors: {
          email: 'Email already exists',
        },
      };
    }
    throw error;
  }
}

export async function login(prevState, formData) {
  const email = formData.get('email');
  const password = formData.get('password');

  const existUser = getUser(email);

  if (!existUser) {
    return {
      errors: {
        email: 'User does not exist',
      },
    };
  }
  const validPassword = verifyPassword(existUser.password, password);
  if (!validPassword) {
    return {
      errors: {
        password: 'Password is incorrect',
      },
    };
  }
  await createAuthSession(existUser.id);
  redirect('/training');
}

export async function auth(mode, prevState, formData) {
  if (mode === 'login') {
    return login(prevState, formData);
  }
  return signup(prevState, formData);
}
