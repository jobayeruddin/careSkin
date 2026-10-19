"use client";

import { useActionState } from "react";
import { Button, Input, Label, Spinner, TextField } from "@heroui/react";

import { signIn, type AuthFormState } from "@/lib/actions/auth";

const initialState: AuthFormState = { message: null };

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="flex w-full flex-col gap-4">
      {next ? <input name="next" type="hidden" value={next} /> : null}

      <TextField isRequired name="email" type="email">
        <Label>Email</Label>
        <Input autoComplete="email" placeholder="you@example.com" />
      </TextField>

      <TextField isRequired name="password" type="password">
        <Label>Password</Label>
        <Input
          autoComplete="current-password"
          placeholder="Your password"
          type="password"
        />
      </TextField>

      {state.message ? (
        <p className="text-sm text-danger" role="alert">
          {state.message}
        </p>
      ) : null}

      <Button className="w-full" isDisabled={pending} type="submit">
        {pending ? <Spinner size="sm" /> : "Sign in"}
      </Button>
    </form>
  );
}
