import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Animated, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Body } from "../components/HR";
import colors from "../constants/colors";

const c = colors.light;

export type ToastTone = "info" | "error" | "success";

type ToastInternal = {
  id: number;
  message: string;
  tone: ToastTone;
};

type ToastContextValue = {
  show: (message: string, opts?: { tone?: ToastTone }) => void;
  showError: (message: string) => void;
  showSuccess: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

let externalShow: ((message: string, tone: ToastTone) => void) | null = null;

export function showToastExternal(message: string, tone: ToastTone = "info") {
  externalShow?.(message, tone);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastInternal | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();
  const idRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    Animated.timing(opacity, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => setToast(null));
  }, [opacity]);

  const show = useCallback(
    (message: string, opts?: { tone?: ToastTone }) => {
      if (!message) return;
      idRef.current += 1;
      setToast({ id: idRef.current, message, tone: opts?.tone ?? "info" });
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }).start();
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(dismiss, 3600);
    },
    [opacity, dismiss],
  );

  useEffect(() => {
    externalShow = (message, tone) => show(message, { tone });
    return () => {
      externalShow = null;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [show]);

  const value = useMemo<ToastContextValue>(
    () => ({
      show,
      showError: (m) => show(m, { tone: "error" }),
      showSuccess: (m) => show(m, { tone: "success" }),
    }),
    [show],
  );

  const bg =
    toast?.tone === "error"
      ? c.plum
      : toast?.tone === "success"
        ? c.forest
        : c.espresso;

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="box-none"
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: insets.bottom + 24,
            opacity,
            zIndex: 9999,
            elevation: 12,
          }}
        >
          <Pressable onPress={dismiss}>
            <View
              style={{
                backgroundColor: bg,
                borderRadius: 14,
                paddingVertical: 14,
                paddingHorizontal: 18,
                shadowColor: "#000",
                shadowOpacity: 0.18,
                shadowRadius: 14,
                shadowOffset: { width: 0, height: 6 },
              }}
            >
              <Body
                size={13}
                color={c.ivory}
                style={Platform.OS === "web" ? { lineHeight: 18 } : undefined}
              >
                {toast.message}
              </Body>
            </View>
          </Pressable>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      show: () => {},
      showError: () => {},
      showSuccess: () => {},
    };
  }
  return ctx;
}
