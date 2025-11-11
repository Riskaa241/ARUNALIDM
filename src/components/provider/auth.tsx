"use client";

import { auth, usersCollection } from "@/lib/firebase";
import { FirebaseError } from "firebase/app";
import {
  User,
  UserCredential,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signOut: () => void;
  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<{
    success: boolean;
    message: string;
    data: UserCredential | null;
  }>;
  signUpWithEmail: (
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ) => Promise<{
    success: boolean;
    message: string;
    data: User | null;
  }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Listen for authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser || null);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      return {
        success: true,
        message: "Berhasil keluar",
        data: null,
      };
    } catch (error) {
      if (error instanceof FirebaseError) {
        return {
          success: false,
          message: error.message,
          data: null,
        };
      }
      return {
        success: false,
        message: "Terjadi kesalahan",
        data: null,
      };
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      return {
        success: true,
        message: "Berhasil masuk",
        data: userCred,
      };
    } catch (error) {
      if (error instanceof FirebaseError) {
        return {
          success: false,
          message: error.message,
          data: null,
        };
      }
      return {
        success: false,
        message: "Terjadi kesalahan",
        data: null,
      };
    }
  };

  const signUpWithEmail = async (
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await updateProfile(userCredential.user, {
        displayName: `${firstName} ${lastName}`,
      });

      const userDoc = doc(usersCollection, userCredential.user.uid);
      await setDoc(userDoc, {
        uid: userCredential.user.uid,
        email,
        first_name: firstName,
        last_name: lastName,
        role: "admin",
        date_of_birth: new Date("2001-06-04"),
        display_name: `${firstName} ${lastName}`,
        phone_number: null,
        school_id: null,
        class_id: null,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp(),
      });

      return {
        success: true,
        message: "Berhasil membuat akun",
        data: userCredential.user,
      };
    } catch (error) {
      if (error instanceof FirebaseError) {
        return {
          success: false,
          message: error.message || "Terjadi kesalahan",
          data: null,
        };
      }
      return {
        success: false,
        message: "Terjadi kesalahan",
        data: null,
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, signOut, signInWithEmail, signUpWithEmail }}
    >
      {children}
    </AuthContext.Provider>
  );
};
