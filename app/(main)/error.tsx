"use client";

import { useEffect } from "react";
import { Button, Result } from "antd";

export default function MainError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Result
      status="error"
      title="Something went wrong"
      subTitle={
        process.env.NODE_ENV === "development"
          ? error.message
          : "We couldn't load this page. Please try again in a moment."
      }
      extra={
        <Button type="primary" onClick={reset}>
          Try again
        </Button>
      }
    />
  );
}
