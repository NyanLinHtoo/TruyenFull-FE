import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Icon } from "@iconify/react";
import Swal from "sweetalert2";
import { useAuth } from "../hooks/useAuth";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { apiClient } from "../api";

// Validation schema
const registerSchema = yup.object().shape({
  username: yup
    .string()
    .min(3, "Tên người dùng phải có ít nhất 3 ký tự")
    .max(20, "Tên người dùng phải có ít nhất 20 ký tự")
    .matches(
      /^[a-zA-Z0-9_]+$/,
      "Tên người dùng chỉ có thể chứa chữ cái, số và dấu gạch dưới"
    )
    .required("Tên người dùng là bắt buộc"),
  email: yup
    .string()
    .email("Vui lòng nhập địa chỉ email hợp lệ")
    .required("Email là bắt buộc"),
  password: yup
    .string()
    .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
    .matches(
      /(?=.*[a-z])/,
      "Mật khẩu phải chứa ít nhất một chữ cái thường"
    )
    .matches(
      /(?=.*[A-Z])/,
      "Mật khẩu phải chứa ít nhất một chữ cái hoa"
    )
    .matches(/(?=.*\d)/, "Mật khẩu phải chứa ít nhất một số")
    .required("Mật khẩu là bắt buộc"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Mật khẩu không khớp")
    .required("Vui lòng xác nhận mật khẩu của bạn"),
  agreeToTerms: yup
    .boolean()
    .required("Bạn phải đồng ý với các điều khoản và điều kiện")
    .oneOf([true], "Bạn phải đồng ý với các điều khoản và điều kiện"),
});

type RegisterFormData = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
};

const RegisterPage = () => {
  useDocumentTitle("Đăng ký");
  const navigate = useNavigate();
  const { register: registerUser, error: authError, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const success = await registerUser(data);
      
      if (success) {
        await Swal.fire({
          icon: "success",
          title: "Đăng ký thành công",
          text: "Chào mừng! Tài khoản của bạn đã được tạo thành công.",
          toast: true,
          position: "top-end",
          timer: 2000,
          showConfirmButton: false,
        });

        // On successful registration, redirect to home page
        navigate("/");
      } else {
        // Error is handled by AuthContext, we can show it here
        await Swal.fire({
          icon: "error",
          title: "Đăng ký thất bại",
          text: authError || "Đã xảy ra lỗi trong quá trình đăng ký. Vui lòng thử lại.",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      console.error("Registration failed:", error);
      await Swal.fire({
        icon: "error",
        title: "Đăng ký thất bại",
        text: "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.",
        confirmButtonText: "OK",
      });
    }
  };

  const handleGoogleSignUp = () => {
    // TODO: Implement Google OAuth registration
    const baseUrl = apiClient.getBaseURL().replace("/api", "");
    window.location.href = `${baseUrl}/auth/login/google`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900">
            <Icon
              icon="heroicons:user-plus"
              className="h-8 w-8 text-indigo-600 dark:text-indigo-400"
            />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
            Tạo tài khoản của bạn
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
            Or{" "}
            <Link
              to="/login"
              className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              đăng nhập vào tài khoản hiện tại của bạn
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Tên người dùng
              </label>
              <input
                {...register("username")}
                type="text"
                autoComplete="username"
                className={`mt-1 relative block w-full px-3 py-2 border ${
                  errors.username
                    ? "border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-400 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500"
                } rounded-md bg-white dark:bg-gray-800 focus:outline-none sm:text-sm`}
                placeholder="Nhập tên người dùng của bạn"
              />
              {errors.username && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Địa chỉ email
              </label>
              <input
                {...register("email")}
                type="email"
                autoComplete="email"
                className={`mt-1 relative block w-full px-3 py-2 border ${
                  errors.email
                    ? "border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-400 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500"
                } rounded-md bg-white dark:bg-gray-800 focus:outline-none sm:text-sm`}
                placeholder="Nhập địa chỉ email của bạn"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="relative">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Mật khẩu
              </label>
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className={`mt-1 relative block w-full px-3 py-2 pr-10 border ${
                  errors.password
                    ? "border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-400 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500"
                } rounded-md bg-white dark:bg-gray-800 focus:outline-none sm:text-sm`}
                placeholder="Nhập mật khẩu của bạn"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center mt-6"
                onClick={() => setShowPassword(!showPassword)}
              >
                <Icon
                  icon={showPassword ? "heroicons:eye-slash" : "heroicons:eye"}
                  className="h-5 w-5 text-gray-400 hover:text-gray-500"
                />
              </button>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="relative">
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Xác nhận mật khẩu
              </label>
              <input
                {...register("confirmPassword")}
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                className={`mt-1 relative block w-full px-3 py-2 pr-10 border ${
                  errors.confirmPassword
                    ? "border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-400 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500"
                } rounded-md bg-white dark:bg-gray-800 focus:outline-none sm:text-sm`}
                placeholder="Xác nhận mật khẩu của bạn"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center mt-6"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Icon
                  icon={
                    showConfirmPassword
                      ? "heroicons:eye-slash"
                      : "heroicons:eye"
                  }
                  className="h-5 w-5 text-gray-400 hover:text-gray-500"
                />
              </button>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <div className="flex items-center">
              <input
                {...register("agreeToTerms")}
                id="agree-terms"
                type="checkbox"
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label
                htmlFor="agree-terms"
                className="ml-2 block text-sm text-gray-900 dark:text-gray-300"
              >
                Tôi đồng ý với{" "}
                <a
                  href="#"
                  className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Điều khoản và Điều kiện
                </a>{" "}
                và{" "}
                <a
                  href="#"
                  className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Chính sách Bảo mật
                </a>
              </label>
            </div>
            {errors.agreeToTerms && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {errors.agreeToTerms.message}
              </p>
            )}
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-indigo-700 dark:hover:bg-indigo-600"
            >
              {isLoading ? (
                <Icon icon="line-md:loading-loop" className="h-5 w-5" />
              ) : (
                <>
                  <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                    <Icon
                      icon="heroicons:user-plus"
                      className="h-5 w-5 text-indigo-500 group-hover:text-indigo-400"
                    />
                  </span>
                  Tạo tài khoản
                </>
              )}
            </button>
          </div>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300 dark:border-gray-600" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={handleGoogleSignUp}
                className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-400 rounded-md shadow-sm bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <Icon icon="flat-color-icons:google" className="h-5 w-5" />
                <span className="ml-2">Đăng ký với Google</span>
              </button>
            </div>
          </div>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:hover:text-indigo-300"
          >
            <Icon icon="heroicons:arrow-left" className="mr-1 h-5 w-5" />
            Quay lại Trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
