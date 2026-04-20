import { AuthForm } from "@/components/auth-form";

export default function SignUpPage() {
  return (
    <div className="page-shell py-4">
      <AuthForm mode="sign-up" />
    </div>
  );
}
