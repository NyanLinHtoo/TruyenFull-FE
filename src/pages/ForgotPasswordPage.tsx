import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { authApi } from "../api";

const ForgotPasswordPage = () => {
  const emailRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = emailRef.current?.value;
    if (!email) return;

    setLoading(true);
    try {
      await authApi.forgotPassword({ email });

      await Swal.fire({
        icon: "success",
        title: "Kiểm tra email của bạn",
        text: "Liên kết đặt lại mật khẩu đã được gửi đến địa chỉ email của bạn.",
        confirmButtonText: "OK",
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: "Không gửi được liên kết đặt lại. Vui lòng thử lại.",
        confirmButtonText: "OK",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100 dark:bg-gray-900">
      <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Quên mật khẩu</h1>
      <p className="mb-6 text-gray-700 dark:text-gray-300">Nhập email của bạn để đặt lại mật khẩu.</p>
      <form
        className="w-full max-w-sm bg-white dark:bg-gray-800 p-6 rounded shadow"
        onSubmit={handleSubmit}
      >
        <input
          ref={emailRef}
          type="email"
          placeholder="Email"
          className="w-full p-2 mb-4 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
          required
        />
        <button
          type="submit"
          className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition-colors"
          disabled={loading}
        >
          {loading ? "Đang gửi..." : "Gửi liên kết đặt lại"}
        </button>
        <div className="mt-4 text-center">
          <Link
            to="/login"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Quay lại đăng nhập
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ForgotPasswordPage;