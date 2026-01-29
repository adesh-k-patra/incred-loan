import { apiRequest } from "./queryClient";
import type { OtpVerification } from "@shared/schema";

export async function verifyOtp(data: OtpVerification) {
  const response = await apiRequest("POST", "/api/auth/verify-otp", data);
  return response.json();
}

export function getAuthHeaders(): Record<string, string> {
  const storedUser = localStorage.getItem("incred_user");
  if (storedUser) {
    try {
      const userData = JSON.parse(storedUser);
      return {
        "x-user-id": userData.id,
      };
    } catch (error) {
      return {};
    }
  }
  return {};
}
