import { GoogleLogin } from "@react-oauth/google";

export default function GoogleSignInButton({ onSuccess, onError }) {
  return (
    <div className="w-full flex justify-center [&>div]:!w-full">
      <GoogleLogin
        onSuccess={onSuccess}
        onError={() => onError?.("Não foi possível entrar com o Google")}
        useOneTap={false}
        theme="outline"
        size="large"
        text="continue_with"
        shape="rectangular"
        locale="pt-BR"
        width="320"
      />
    </div>
  );
}
