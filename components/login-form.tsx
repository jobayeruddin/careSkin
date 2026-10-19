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

      <TextField
        isRequired
        className="flex flex-col gap-2"
        name="email"
        type="email"
      >
        <Label className="mono-label">Email</Label>
        <Input
          autoComplete="email"
          className="h-11 bg-background"
          placeholder="you@example.com"
        />
      </TextField>

      <TextField
        isRequired
        className="flex flex-col gap-2"
        name="password"
        type="password"
      >
        <Label className="mono-label">Password</Label>
        <Input
          autoComplete="current-password"
          className="h-11 bg-background"
          placeholder="Your password"
          type="password"
        />
      </TextField>

      {state.message ? (
        <p
          aria-live="polite"
          className="rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-sm text-danger"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}

      <Button
        className="mt-1 h-11 w-full rounded-full"
        isDisabled={pending}
        type="submit"
      >
        {pending ? <Spinner size="sm" /> : "Sign in"}
      </Button>
    </form>
  );
}
