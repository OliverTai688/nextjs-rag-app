"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import axios from "axios";

export default function RagApp({ open }: { open: boolean }) {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState("");
  const [passcode, setPasscode] = useState("");
  const [notice, setNotice] = useState("");

  const fetchRAGResponse = async () => {
    if (!query) return;
    setNotice("");
    try {
      const res = await axios.post(
        "/api/query",
        { query },
        { headers: { "x-demo-passcode": encodeURIComponent(passcode) } }
      );
      setResponse(res.data.response);
    } catch (error) {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      setNotice(
        status === 401 || status === 429
          ? (axios.isAxiosError(error) && error.response?.data?.error) || "通行碼不對"
          : "沒有回應，請再試一次"
      );
      console.error("Error fetching response", error);
    }
  };

  return (
    <div className="flex flex-col items-center p-6 min-h-screen bg-gray-100">
      <Card className="w-full max-w-md shadow-md">
        <CardContent className="p-6">
          {open ? (
            <>
              <Input
                type="password"
                placeholder="通行碼"
                aria-label="通行碼"
                autoComplete="off"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="mb-4"
              />
              <Input
                placeholder="Enter your query"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="mb-4"
              />
              <Button onClick={fetchRAGResponse} className="w-full">Submit</Button>
              {notice && <p role="alert" className="mt-4 text-sm text-red-600">{notice}</p>}
            </>
          ) : (
            <p className="text-center text-sm text-gray-600">這個示範的 AI 先關著</p>
          )}
          {response && (
            <div className="mt-4 p-4 border rounded-md bg-white shadow-sm">
              {response}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
