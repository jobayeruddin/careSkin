"use client";

import type { ComponentProps } from "react";

import { useFormStatus } from "react-dom";
import { Button, Spinner } from "@heroui/react";

type SubmitButtonProps = ComponentProps<typeof Button>;

export function SubmitButton({
  children,
  isDisabled,
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button isDisabled={pending || isDisabled} type="submit" {...props}>
      {pending ? <Spinner size="sm" /> : children}
    </Button>
  );
}
