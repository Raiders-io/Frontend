import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PasswordInput } from "@/components/auth/PasswordInput"
import { FormDialog } from "@/components/FormDialog"
import { FormField } from "@/components/FormField"
import { authService } from "@/services/auth_service"
import { PASSWORD_MIN_LENGTH, passwordSchema } from "@/utils/schema/authSchema"

const schema = z
  .object({
    currentPassword: passwordSchema.min(1, "Enter your current password."),
    password: passwordSchema,
    passwordConfirmation: passwordSchema.min(1, "Confirm your new password."),
  })
  .refine((d) => d.password === d.passwordConfirmation, {
    message: "Passwords don't match.",
    path: ["passwordConfirmation"],
  })
  .refine((d) => d.password !== d.currentPassword, {
    message: "The new password must be different from the current one.",
    path: ["password"],
  })

type PasswordForm = z.infer<typeof schema>

export function ChangePasswordDialog() {
  const form = useForm<PasswordForm>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      currentPassword: "",
      password: "",
      passwordConfirmation: "",
    },
  })

  return (
    <FormDialog
      form={form}
      trigger={
        <Button variant="outline" size="sm">
          <KeyRound />
          Change password
        </Button>
      }
      title="Change password"
      description="Enter your current password, then choose a new one."
      submitLabel="Update password"
      pendingLabel="Updating…"
      successMessage="Password updated."
      errorMessage="Password update failed. Please try again."
      onSubmit={(values) => authService.changePassword(values)}
      onError={(_, message) => {
        form.resetField("currentPassword")
        form.setError(
          "currentPassword",
          { type: "server", message },
          { shouldFocus: true },
        )
      }}
    >
      <FormField<PasswordForm> name="currentPassword" label="Current password">
        {(control) => (
          <PasswordInput {...control} autoComplete="current-password" />
        )}
      </FormField>

      <FormField<PasswordForm>
        name="password"
        label="New password"
        hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
        options={{
          // Keep the confirmation in sync once it has been filled in.
          onChange: () => {
            if (form.getValues("passwordConfirmation")) {
              void form.trigger("passwordConfirmation")
            }
          },
        }}
      >
        {(control) => (
          <PasswordInput {...control} autoComplete="new-password" />
        )}
      </FormField>

      <FormField<PasswordForm>
        name="passwordConfirmation"
        label="Confirm new password"
      >
        {(control) => (
          <PasswordInput {...control} autoComplete="new-password" />
        )}
      </FormField>
    </FormDialog>
  )
}
