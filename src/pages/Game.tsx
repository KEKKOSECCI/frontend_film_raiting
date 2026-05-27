import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";

interface Movie {
  id: number;
  title: string;
  description: string;
  poster: string;
  rating: number;
}

interface GameResult {
  score: number;
  accuracy: number;
  userRating: number;
  actualRating: number;
}

const Game: React.FC = () => {
  const { token } = useAuth();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [userRating, setUserRating] = useState(5);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [error, setError] = useState("");

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const client = axios.create({
    baseURL: API_URL,
    headers: { Authorization: `Bearer ${token}` },
  });

  const fetchMovie = useCallback(async () => {
    setIsLoading(true);
    setError("");
    setGameResult(null);
    try {
      const response = await client.get("/game/random-movie");
      setMovie(response.data);
      setUserRating(5);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Errore nel caricamento del film";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const handleSubmitRating = async () => {
    if (!movie) return;

    setIsSubmitting(true);
    try {
      const response = await client.post("/game/submit-rating", {
        movieId: movie.id,
        movieTitle: movie.title,
        moviePoster: movie.poster,
        userRating,
        actualRating: movie.rating,
      });
      setGameResult(response.data);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Errore nella sottomissione del rating";
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    fetchMovie();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-2xl text-gray-700 dark:text-gray-300">
          Caricamento film...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="container mx-auto max-w-2xl">
        {error && (
          <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
            {error}
          </div>
        )}

        {!gameResult ? (
          <>
            {movie && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="w-full h-96 object-cover"
                />
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    {movie.title}
                  </h2>
                  <p className="text-gray-700 dark:text-gray-300 mb-6">
                    {movie.description}
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Quanto vi ha piaciuto? ({userRating.toFixed(1)}/10)
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        step="0.1"
                        value={userRating}
                        onChange={(e) =>
                          setUserRating(parseFloat(e.target.value))
                        }
                        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-2">
                        <span>0</span>
                        <span>5</span>
                        <span>10</span>
                      </div>
                    </div>

                    <button
                      onClick={handleSubmitRating}
                      disabled={isSubmitting}
                      className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold rounded-lg transition"
                    >
                      {isSubmitting ? "Caricamento..." : "Invia Rating"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Risultati!
            </h2>

            <div className="space-y-4 mb-8">
              <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
                <p className="text-gray-600 dark:text-gray-300">Il tuo voto</p>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {gameResult.userRating.toFixed(1)}/10
                </p>
              </div>

              <div className="bg-green-50 dark:bg-green-900 p-4 rounded-lg">
                <p className="text-gray-600 dark:text-gray-300">Voto reale</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {gameResult.actualRating.toFixed(1)}/10
                </p>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900 p-4 rounded-lg">
                <p className="text-gray-600 dark:text-gray-300">Precisione</p>
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  {gameResult.accuracy}%
                </p>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg">
                <p className="text-gray-600 dark:text-gray-300">Punteggio</p>
                <p className="text-4xl font-bold text-yellow-600 dark:text-yellow-400">
                  {gameResult.score}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setGameResult(null);
                fetchMovie();
              }}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition"
            >
              Prossimo Film
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Game;
