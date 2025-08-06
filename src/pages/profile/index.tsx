import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/hooks/useAuth";

export default function Profile() {
    const { user, loading } = useAuth();
    const router = useRouter();

    if (!user) {
        router.replace("/auth/Login");
    } else if (user.role === "buyer") {
        router.replace("/profile/buyer");
    } else if (user.role === "seller") {
        router.replace("/profile/seller");
    }


    return null;
}
