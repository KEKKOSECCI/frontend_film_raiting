import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

interface AdminStats {
  totalUsers: number;
  totalGames: number;
  totalAdmins: number;
}

interface AdminUser {
  id: string;
  username: string;
  email: string;
  isAdmin: boolean;
  createdAt: string;
}

const Admin: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const limit = 20;

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const client = axios.create({
    baseURL: API_URL,
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    if (!user?.isAdmin) {
      navigate("/");
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [statsRes, usersRes] = await Promise.all([
          client.get("/admin/stats"),
          client.get("/admin/users", { params: { page, limit } }),
        ]);
        setStats(statsRes.data);
        setUsers(usersRes.data.users);
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : "Errore nel caricamento";
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [page, client, user?.isAdmin, navigate]);

  const toggleAdminStatus = async (userId: string) => {
    try {
      const response = await client.patch(`/admin/users/${userId}/admin`);
      setUsers(
        users.map((u) =>
          u.id === userId ? { ...u, isAdmin: response.data.isAdmin } : u,
        ),
      );
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Errore nell'aggiornamento";
      setError(errorMessage);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-2xl text-gray-700 dark:text-gray-300">
          Caricamento...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="container mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-900 dark:text-white">
          🛡️ Pannello Admin
        </h1>

        {error && (
          <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
            {error}
          </div>
        )}

        {/* Statistiche */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                Utenti Totali
              </p>
              <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                {stats.totalUsers}
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                Partite Totali
              </p>
              <p className="text-4xl font-bold text-green-600 dark:text-green-400">
                {stats.totalGames}
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-2">Admin</p>
              <p className="text-4xl font-bold text-orange-600 dark:text-orange-400">
                {stats.totalAdmins}
              </p>
            </div>
          </div>
        )}

        {/* Lista Utenti */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
            Gestione Utenti
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-6 py-4 text-left font-bold text-gray-900 dark:text-white">
                    Username
                  </th>
                  <th className="px-6 py-4 text-left font-bold text-gray-900 dark:text-white">
                    Email
                  </th>
                  <th className="px-6 py-4 text-center font-bold text-gray-900 dark:text-white">
                    Admin
                  </th>
                  <th className="px-6 py-4 text-center font-bold text-gray-900 dark:text-white">
                    Azioni
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-200 dark:border-gray-700"
                  >
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                      {user.username}
                    </td>
                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                          user.isAdmin
                            ? "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {user.isAdmin ? "✓" : "✗"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {user.id !== (user as any)?.id && (
                        <button
                          onClick={() => toggleAdminStatus(user.id)}
                          className="px-4 py-1 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-bold transition text-sm"
                        >
                          {user.isAdmin ? "Rimuovi" : "Rendi"} Admin
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-between items-center">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg font-bold transition"
            >
              Precedente
            </button>
            <span className="text-gray-700 dark:text-gray-300">
              Pagina {page}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition"
            >
              Prossima
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
