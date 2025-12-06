import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Icon } from "@iconify/react";
import Swal from "sweetalert2";
import { useAuth } from "../hooks/useAuth";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { apiClient } from "../api";

const loginSchema = yup.object().shape({
  username: yup.string().required("Tên người dùng là bắt buộc"),
  password: yup
    .string()
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự")
    .required("Mật khẩu là bắt buộc"),
});

type LoginFormData = {
  username: string;
  password: string;
};

const LoginPage = () => {
  useDocumentTitle("Login");
  const navigate = useNavigate();
  const location = useLocation();
  const { login, error: authError, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  // Get the intended destination from location state
  const from = location.state?.from?.pathname || "/";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: yupResolver(loginSchema) });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const success = await login(data);
      
      if (success) {
        await Swal.fire({
          icon: "success",
          title: "Login Successful",
          text: "Welcome back!",
          toast: true,
          position: "top-end",
          timer: 1500,
          showConfirmButton: false,
        });

        navigate(from);
      } else {
        await Swal.fire({
          icon: "error",
          title: "Đăng nhập không thành công",
          text: authError || "Tên người dùng hoặc mật khẩu không hợp lệ.",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      console.error("Login failed:", error);
      await Swal.fire({
        icon: "error",
        title: "Đăng nhập không thành công",
        text: "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.",
        confirmButtonText: "OK",
      });
    }
  };

  const handleGoogleLogin = () => {
    const baseUrl = apiClient.getBaseURL().replace("/api", "");
    window.location.href = `${baseUrl}/auth/login/google`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900">
            <Icon
              icon="heroicons:book-open"
              className="h-8 w-8 text-indigo-600 dark:text-indigo-400"
            />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">
            Đăng nhập vào tài khoản của bạn
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Hoặc{" "}
            <Link
              to="/register"
              className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              tạo tài khoản mới
            </Link>
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="rounded-md shadow-sm -space-y-px dark:text-black">
            <div>
              <label htmlFor="username" className="sr-only">
                Tên đăng nhập
              </label>
              <input
                {...register("username")}
                type="text"
                autoComplete="username"
                placeholder="Tên người dùng"
                className={`relative block w-full px-3 py-2 border rounded-t-md bg-white dark:bg-gray-800 dark:text-gray-400 focus:outline-none focus:z-10 sm:text-sm ${
                  errors.username
                    ? "border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-400 placeholder-gray-500 dark:placeholder-gray-500 focus:ring-indigo-500 focus:border-indigo-500"
                }`}
              />
              {errors.username && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.username.message}
                </p>
              )}
            </div>
            <div className="relative">
              <label htmlFor="password" className="sr-only">
                Mật khẩu
              </label>
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Mật khẩu"
                className={`relative block w-full px-3 py-2 pr-10 border rounded-b-md bg-white dark:bg-gray-800 focus:outline-none focus:z-10 sm:text-sm ${
                  errors.password
                    ? "border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-400 placeholder-gray-500 dark:placeholder-gray-500 focus:ring-indigo-500 focus:border-indigo-500"
                }`}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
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
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="remember-me" className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-900 dark:text-gray-300">
                Nhớ tôi nhé
              </span>
            </label>
          <Link
            to="/forgot-password"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              Quên mật khẩu?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="group relative w-full flex justify-center items-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 dark:bg-indigo-700 dark:hover:bg-indigo-600"
          >
            {isLoading ? (
              <Icon
                icon="line-md:loading-loop"
                className="h-5 w-5 animate-spin"
              />
            ) : (
              <>
                <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                  <Icon
                    icon="heroicons:lock-closed"
                    className="h-5 w-5 text-indigo-500 group-hover:text-indigo-400"
                  />
                </span>
                Đăng nhập
              </>
            )}
          </button>

          <div className="mt-6 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400">
                Hoặc tiếp tục với
              </span>
            </div>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full inline-flex justify-center items-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <Icon icon="flat-color-icons:google" className="h-5 w-5" />
              <span className="ml-2">Đăng nhập với Google</span>
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center text-sm font-medium text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
          >
            <Icon icon="heroicons:arrow-left" className="mr-1 h-5 w-5" />
            Quay lại Trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
