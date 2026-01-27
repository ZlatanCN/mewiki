import { useMutation } from "@tanstack/react-query";
import { RegisterForm } from "@/lib/validations";
import { register } from "@/services/auth";

const useRegister = () => {
  return useMutation({
    mutationFn: (values: RegisterForm) => register(values),
  });
};

export { useRegister };
