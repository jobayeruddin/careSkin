"use client";

import type { Profile, Role } from "@/types/supabase";

import { useActionState, useState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Chip,
  ChipLabel,
  Input,
  Label,
  Spinner,
  TextField,
} from "@heroui/react";

import {
  deleteUser,
  inviteUser,
  updateUserRole,
  type UserFormState,
} from "@/lib/actions/users";

const initialState: UserFormState = { message: null, success: null };

function isRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}

interface UsersManagerProps {
  currentUserId: string;
  profiles: Profile[];
}

type MembersMessage = { tone: "error" | "success"; text: string };

export function UsersManager({ currentUserId, profiles }: UsersManagerProps) {
  const [inviteState, inviteAction, invitePending] = useActionState(
    inviteUser,
    initialState,
  );
  const [membersMessage, setMembersMessage] = useState<MembersMessage | null>(
    null,
  );
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const runUserAction = async (
    userId: string,
    action: () => Promise<UserFormState>,
  ) => {
    setBusyUserId(userId);
    setMembersMessage(null);

    try {
      const result = await action();

      if (result.message) {
        setMembersMessage({ tone: "error", text: result.message });
      } else if (result.success) {
        setMembersMessage({ tone: "success", text: result.success });
      }
    } catch (error) {
      if (isRedirectError(error)) throw error;
      setMembersMessage({ tone: "error", text: "Something went wrong." });
    } finally {
      setBusyUserId(null);
    }
  };

  const setRole = (userId: string, role: Role) => {
    const formData = new FormData();

    formData.set("user_id", userId);
    formData.set("role", role);
    void runUserAction(userId, () => updateUserRole(formData));
  };

  const removeUser = (userId: string) => {
    if (
      !window.confirm("Remove this user? Their access is revoked immediately.")
    ) {
      return;
    }
    const formData = new FormData();

    formData.set("user_id", userId);
    void runUserAction(userId, () => deleteUser(formData));
  };

  return (
    <div className="flex flex-col gap-6">
      <Card className="reveal reveal-delay-1">
        <CardHeader>
          <p className="eyebrow">Access</p>
          <CardTitle className="mt-1 text-base">Invite teammate</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={inviteAction} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                isRequired
                className="flex flex-col gap-2"
                name="email"
                type="email"
              >
                <Label className="mono-label">Email</Label>
                <Input placeholder="teammate@example.com" />
              </TextField>
              <TextField className="flex flex-col gap-2" name="full_name">
                <Label className="mono-label">Full name</Label>
                <Input placeholder="Optional" />
              </TextField>
            </div>

            <Checkbox name="role" value="supervisor">
              <Checkbox.Content>
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                Grant supervisor role
              </Checkbox.Content>
            </Checkbox>

            {inviteState.message ? (
              <p
                className="rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-sm text-danger"
                role="alert"
              >
                {inviteState.message}
              </p>
            ) : null}
            {inviteState.success ? (
              <p
                className="rounded-lg border border-success/40 bg-success-soft px-3 py-2 text-sm text-success-soft-foreground"
                role="status"
              >
                {inviteState.success}
              </p>
            ) : null}

            <Button
              className="self-start"
              isDisabled={invitePending}
              type="submit"
            >
              {invitePending ? <Spinner size="sm" /> : "Send invite"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="reveal reveal-delay-2">
        <CardHeader>
          <p className="eyebrow">Workspace</p>
          <CardTitle className="mt-1 text-base">
            Members ({profiles.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {membersMessage ? (
            <p
              className={
                membersMessage.tone === "error"
                  ? "pb-3 text-sm text-danger"
                  : "pb-3 text-sm text-success"
              }
              role={membersMessage.tone === "error" ? "alert" : "status"}
            >
              {membersMessage.text}
            </p>
          ) : null}

          <ul className="flex flex-col divide-y divide-separator">
            {profiles.map((profile) => (
              <li
                key={profile.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {profile.full_name || profile.email}
                  </p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    {profile.email}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Chip
                    color={profile.role === "supervisor" ? "accent" : "default"}
                  >
                    <ChipLabel>{profile.role}</ChipLabel>
                  </Chip>

                  {profile.id === currentUserId ? (
                    <span className="text-xs text-muted">You</span>
                  ) : (
                    <>
                      <Button
                        isDisabled={busyUserId === profile.id}
                        size="sm"
                        variant="tertiary"
                        onPress={() =>
                          setRole(
                            profile.id,
                            profile.role === "supervisor"
                              ? "user"
                              : "supervisor",
                          )
                        }
                      >
                        {busyUserId === profile.id ? (
                          <Spinner size="sm" />
                        ) : profile.role === "supervisor" ? (
                          "Demote"
                        ) : (
                          "Make supervisor"
                        )}
                      </Button>
                      <Button
                        isDisabled={busyUserId === profile.id}
                        size="sm"
                        variant="danger-soft"
                        onPress={() => removeUser(profile.id)}
                      >
                        {busyUserId === profile.id ? (
                          <Spinner size="sm" />
                        ) : (
                          "Remove"
                        )}
                      </Button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
