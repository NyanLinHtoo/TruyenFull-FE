import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { authApi } from "../api";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  // Decode JWT to check expiration (client-side check)
  function isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (!payload.exp) return true;
      return Date.now() / 1000 > payload.exp;
    } catch {
      return true;
    }
  }

  const expired = !token || isTokenExpired(token);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      Swal.fire({ icon: "error", title: "Mật khẩu không khớp" });
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({ token, new_password: password });
      // await new Promise((r) => setTimeout(r, 800)); // mock
      await Swal.fire({
        icon: "success",
        title: "Đã thay đổi mật khẩu!",
        text: "Bây giờ bạn có thể đăng nhập bằng mật khẩu mới.",
        confirmButtonText: "Đi đến Đăng nhập",
      });
      window.location.href = "/login";
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: "Không thể đặt lại mật khẩu. Liên kết có thể đã hết hạn hoặc không hợp lệ.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-sm bg-white dark:bg-gray-800 p-6 rounded shadow">
        <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Reset Password</h1>
        {expired ? (
          <div className="text-red-600 dark:text-red-400 mb-4">
            This reset link is invalid or has expired.
            <div className="mt-4">
              <Link to="/forgot-password" className="text-blue-600 dark:text-blue-400 hover:underline">
                Request a new reset link
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <input
              type="password"
              placeholder="New Password"
              className="w-full p-2 mb-4 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
            />
            <input
              type="password"
              placeholder="Confirm Password"
              className="w-full p-2 mb-4 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              required
              minLength={6}
            />
            <button
              type="submit"
              className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition-colors"
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
            <div className="mt-4 text-center">
              <Link to="/login" className="text-blue-600 dark:text-blue-400 hover:underline">
                Back to Login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;