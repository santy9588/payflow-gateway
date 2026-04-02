import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Copy, Eye, EyeOff, Key, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";

export default function ApiKeys() {
  const { actor } = useActor();
  const [apiKey, setApiKey] = useState<string>("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);

  const generateKey = async () => {
    if (!actor) return;
    setLoading(true);
    try {
      const keyBytes = await actor.createApiKey();
      const hex = Array.from(keyBytes)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      setApiKey(hex);
      toast.success("API key generated");
    } catch {
      toast.error("Failed to generate API key");
    } finally {
      setLoading(false);
    }
  };

  const getKey = async () => {
    if (!actor) return;
    setLoading(true);
    try {
      const keyBytes = await actor.getApiKey();
      const hex = Array.from(keyBytes)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      setApiKey(hex);
    } catch {
      toast.error("No API key found. Generate one first.");
    } finally {
      setLoading(false);
    }
  };

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="max-w-[800px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">
          API Keys
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your gateway API credentials.
        </p>
      </div>

      <Card className="border-border shadow-card">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-accent/10 rounded-lg">
              <Key className="h-4 w-4 text-blue-accent" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">
                Gateway API Key
              </CardTitle>
              <CardDescription className="text-xs">
                Use this key to authenticate requests to the PayFlow API.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                data-ocid="apikey.input"
                type={showKey ? "text" : "password"}
                value={apiKey || "No key generated yet"}
                readOnly
                className="pr-10 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showKey ? "Hide key" : "Show key"}
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {apiKey && (
              <Button
                data-ocid="apikey.copy.button"
                variant="outline"
                size="sm"
                onClick={copyKey}
              >
                <Copy className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              data-ocid="apikey.generate.button"
              onClick={generateKey}
              disabled={loading}
              className="bg-navy text-white hover:bg-navy/90"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Generate New Key
            </Button>
            <Button
              data-ocid="apikey.view.button"
              variant="outline"
              onClick={getKey}
              disabled={loading}
            >
              View Existing Key
            </Button>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-xs text-amber-800 font-medium">
              ⚠️ Keep your API key secure. Never share it publicly or commit it
              to version control.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border shadow-card">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">
            Integration Example
          </CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted rounded-lg p-4 text-xs font-mono overflow-x-auto text-foreground">
            {`curl -X POST https://payflow.gateway/api/v1/transactions \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "customerName": "John Doe",\n    "amount": 2999,\n    "paymentMethod": "googlePay"\n  }'`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
