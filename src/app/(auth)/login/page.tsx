import React from 'react'
import { LoginForm } from '@/components/Auth/login-form';

// Errors Auth.js reports by redirecting here, for example after an OAuth sign-in
const errorMessage = (code?: string) => {
  if (!code) return undefined;
  return code === "OAuthAccountNotLinked"
    ? "This email is already registered. Sign in the way you did before."
    : "Something went wrong!";
}

const LoginPage = async ({ searchParams }: { searchParams: Promise<{ error?: string }> }) => {
  const { error } = await searchParams;

  return (
    <div>
      <LoginForm initialError={errorMessage(error)}/>
    </div>
   );
}

export default LoginPage;
