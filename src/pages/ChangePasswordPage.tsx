import { useState } from "react";
import Swal from "sweetalert2";
import { useNavigate, Link } from "react-router-dom";
import { authApi } from "../api"; // Uncomment and use your real API

const ChangePasswordPage = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      Swal.fire({ icon: "error", title: "Mật khẩu không khớp" });
      return;
    }
    setLoading(true);
    try {
      await authApi.changePassword({ oldPassword, newPassword });
      // await new Promise((r) => setTimeout(r, 800)); // mock
      await Swal.fire({
        icon: "success",
        title: "Đã thay đổi mật khẩu!",
        confirmButtonText: "OK",
      });
      navigate("/profile");
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: "Không thể thay đổi mật khẩu. Vui lòng kiểm tra lại mật khẩu cũ.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <form
        className="w-full max-w-sm bg-white dark:bg-gray-800 p-6 rounded shadow"
        onSubmit={handleSubmit}
      >
        <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Thay đổi mật khẩu</h1>
        <input
          type="password"
          placeholder="Mật khẩu cũ"
          className="w-full p-2 mb-4 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
          value={oldPassword}
          onChange={e => setOldPassword(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Mật khẩu mới"
          className="w-full p-2 mb-4 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          required
          minLength={6}
        />
        <input
          type="password"
          placeholder="Xác nhận mật khẩu mới"
          className="w-full p-2 mb-4 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          required
          minLength={6}
        />
        <button
          type="submit"
          className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition-colors"
          disabled={loading}
        >
          {loading ? "Đang thay đổi..." : "Thay đổi mật khẩu"}
        </button>
        <Link
          to="/profile"
          className="block mt-4 text-center text-blue-600 dark:text-blue-400 hover:underline"
        >
          Quay lại trang hồ sơ
        </Link>
      </form>
    </div>
  );
};

export default ChangePasswordPage;