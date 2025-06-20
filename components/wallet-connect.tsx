"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { WalletIcon, PlusCircleIcon, ImportIcon, AlertCircleIcon, CheckCircleIcon } from "lucide-react"
import { blockchain } from "@/services/blockchain-service-factory"
import { useToast } from "@/hooks/use-toast"
import { supabaseClient } from "@/app/api/supabase/client"

export function WalletConnect() {
  const [activeTab, setActiveTab] = useState<string>("connect")
  const [privateKey, setPrivateKey] = useState<string>("")
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [newWallet, setNewWallet] = useState<{ address: string; privateKey: string } | null>(null)
  const [initialized, setInitialized] = useState(false)
  const { toast } = useToast()

  // Memoize the wallet connection function to prevent infinite loops
  const connectWallet = useCallback(
    async (key: string, saveToStorage = true) => {
      if (isLoading) return // Prevent multiple simultaneous connections

      setIsLoading(true)
      setError(null)

      try {
        const connected = blockchain.connectWithPrivateKey(key)

        if (connected) {
          const address = await blockchain.getAddress()
          setWalletAddress(address)
          setIsConnected(true)

          if (saveToStorage) {
            // Save to local storage
            localStorage.setItem("sui_wallet", JSON.stringify({ privateKey: key }))

            // Save to user profile if logged in
            try {
              const { data } = await supabaseClient.auth.getUser()
              if (data.user) {
                await supabaseClient.auth.updateUser({
                  data: {
                    wallet_address: address,
                  },
                })
              }
            } catch (authError) {
              console.warn("Could not update user profile with wallet address:", authError)
              // Don't fail the wallet connection if profile update fails
            }
          }

          toast({
            title: "Wallet Connected",
            description: `Connected to ${address?.substring(0, 6)}...${address?.substring(address.length - 4)}`,
          })
        } else {
          setError("Failed to connect wallet. Invalid private key.")
        }
      } catch (e) {
        setError("Error connecting wallet. Please check your private key.")
        console.error("Error connecting wallet:", e)
      } finally {
        setIsLoading(false)
      }
    },
    [isLoading, toast],
  )

  // Initialize wallet connection on mount
  useEffect(() => {
    if (initialized) return

    const initializeWallet = async () => {
      try {
        // Check if we have a wallet in local storage
        const storedWallet = localStorage.getItem("sui_wallet")
        if (storedWallet) {
          const wallet = JSON.parse(storedWallet)
          if (wallet.privateKey) {
            setPrivateKey(wallet.privateKey)
            await connectWallet(wallet.privateKey, false)
          }
        }
      } catch (e) {
        console.error("Error parsing stored wallet:", e)
        // Clear invalid stored wallet
        localStorage.removeItem("sui_wallet")
      } finally {
        setInitialized(true)
      }
    }

    initializeWallet()
  }, [initialized, connectWallet])

  const handleConnect = useCallback(() => {
    if (!privateKey) {
      setError("Please enter a private key")
      return
    }

    connectWallet(privateKey)
  }, [privateKey, connectWallet])

  const createNewWallet = useCallback(() => {
    if (isLoading) return

    setIsLoading(true)
    setError(null)

    try {
      const wallet = blockchain.createWallet()
      setNewWallet(wallet)
    } catch (e) {
      setError("Error creating new wallet")
      console.error("Error creating wallet:", e)
    } finally {
      setIsLoading(false)
    }
  }, [isLoading])

  const importWallet = useCallback(() => {
    if (!privateKey) {
      setError("Please enter a private key")
      return
    }

    if (isLoading) return

    setIsLoading(true)
    setError(null)

    try {
      const result = blockchain.importWallet(privateKey)

      if (result.success && result.address) {
        setWalletAddress(result.address)
        connectWallet(privateKey)
      } else {
        setError(result.error || "Invalid private key")
      }
    } catch (e) {
      setError("Error importing wallet")
      console.error("Error importing wallet:", e)
    } finally {
      setIsLoading(false)
    }
  }, [privateKey, isLoading, connectWallet])

  const disconnectWallet = useCallback(() => {
    setIsConnected(false)
    setWalletAddress(null)
    setPrivateKey("")
    localStorage.removeItem("sui_wallet")

    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected",
    })
  }, [toast])

  const copyToClipboard = useCallback(
    (text: string) => {
      navigator.clipboard.writeText(text)
      toast({
        title: "Copied to clipboard",
        description: "Text has been copied to your clipboard",
      })
    },
    [toast],
  )

  return (
    <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-tech-purple/10 via-tech-blue/5 to-transparent"></div>
      <CardHeader className="relative z-10">
        <CardTitle className="text-tech-glow flex items-center">
          <WalletIcon className="h-5 w-5 mr-2 text-brand-green" />
          Sui Wallet
        </CardTitle>
        <CardDescription className="text-tech-glow/70">
          {isConnected ? "Manage your connected wallet" : "Connect to the Sui blockchain"}
        </CardDescription>
      </CardHeader>
      <CardContent className="relative z-10">
        {isConnected ? (
          <div className="space-y-4">
            <div className="p-3 bg-tech-dark/50 rounded-lg border border-tech-indigo/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-tech-glow/70">Address:</span>
                <span className="text-sm font-mono text-tech-glow">
                  {walletAddress?.substring(0, 6)}...{walletAddress?.substring(walletAddress.length - 4)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-tech-glow/70">Network:</span>
                <span className="text-sm text-tech-glow">Testnet</span>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full border-tech-indigo text-tech-neon hover:bg-tech-indigo/20"
              onClick={disconnectWallet}
            >
              Disconnect Wallet
            </Button>
          </div>
        ) : (
          <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3 bg-tech-dark border border-tech-indigo/30">
              <TabsTrigger
                value="connect"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
              >
                Connect
              </TabsTrigger>
              <TabsTrigger
                value="create"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
              >
                Create
              </TabsTrigger>
              <TabsTrigger
                value="import"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
              >
                Import
              </TabsTrigger>
            </TabsList>

            <TabsContent value="connect" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="private-key" className="text-tech-glow">
                  Private Key
                </Label>
                <Input
                  id="private-key"
                  type="password"
                  placeholder="Enter your private key"
                  value={privateKey}
                  onChange={(e) => setPrivateKey(e.target.value)}
                  className="bg-tech-dark/50 border-tech-indigo/30 focus:border-tech-cyan focus:ring-tech-cyan"
                />
              </div>

              {error && (
                <Alert className="bg-destructive/20 border-destructive/30">
                  <AlertCircleIcon className="h-4 w-4 text-destructive" />
                  <AlertTitle className="text-destructive">Error</AlertTitle>
                  <AlertDescription className="text-destructive/90">{error}</AlertDescription>
                </Alert>
              )}

              <Button
                className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
                onClick={handleConnect}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin mr-2"></div>
                    Connecting...
                  </>
                ) : (
                  <>
                    <WalletIcon className="mr-2 h-4 w-4" /> Connect Wallet
                  </>
                )}
              </Button>
            </TabsContent>

            <TabsContent value="create" className="space-y-4">
              {newWallet ? (
                <div className="space-y-4">
                  <Alert className="bg-brand-green/20 border-brand-green/30">
                    <CheckCircleIcon className="h-4 w-4 text-brand-green" />
                    <AlertTitle className="text-tech-glow">Wallet Created</AlertTitle>
                    <AlertDescription className="text-tech-glow/70">
                      Your new wallet has been created. Make sure to save your private key in a secure location.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-2">
                    <Label className="text-tech-glow">Address</Label>
                    <div className="flex">
                      <Input
                        readOnly
                        value={newWallet.address}
                        className="bg-tech-dark/50 border-tech-indigo/30 font-mono text-sm"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="ml-2 hover:bg-tech-indigo/20"
                        onClick={() => copyToClipboard(newWallet.address)}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-tech-neon"
                        >
                          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                        </svg>
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-tech-glow">Private Key</Label>
                    <div className="flex">
                      <Input
                        readOnly
                        type="password"
                        value={newWallet.privateKey}
                        className="bg-tech-dark/50 border-tech-indigo/30 font-mono text-sm"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="ml-2 hover:bg-tech-indigo/20"
                        onClick={() => copyToClipboard(newWallet.privateKey)}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-tech-neon"
                        >
                          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                        </svg>
                      </Button>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      className="flex-1 border-tech-indigo text-tech-neon hover:bg-tech-indigo/20"
                      onClick={() => {
                        setPrivateKey(newWallet.privateKey)
                        setNewWallet(null)
                        setActiveTab("connect")
                      }}
                    >
                      Use This Wallet
                    </Button>
                    <Button
                      className="flex-1 bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
                      onClick={() => setNewWallet(null)}
                    >
                      Create Another
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-tech-glow/70">
                    Create a new Sui wallet. This will generate a new address and private key.
                  </p>

                  <Alert className="bg-tech-indigo/20 border-tech-indigo/30">
                    <AlertCircleIcon className="h-4 w-4 text-tech-neon" />
                    <AlertTitle className="text-tech-glow">Important</AlertTitle>
                    <AlertDescription className="text-tech-glow/70">
                      Make sure to save your private key in a secure location. If you lose it, you will lose access to
                      your wallet.
                    </AlertDescription>
                  </Alert>

                  <Button
                    className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
                    onClick={createNewWallet}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin mr-2"></div>
                        Creating...
                      </>
                    ) : (
                      <>
                        <PlusCircleIcon className="mr-2 h-4 w-4" /> Create New Wallet
                      </>
                    )}
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="import" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="import-private-key" className="text-tech-glow">
                  Private Key
                </Label>
                <Input
                  id="import-private-key"
                  type="password"
                  placeholder="Enter your private key"
                  value={privateKey}
                  onChange={(e) => setPrivateKey(e.target.value)}
                  className="bg-tech-dark/50 border-tech-indigo/30 focus:border-tech-cyan focus:ring-tech-cyan"
                />
              </div>

              {error && (
                <Alert className="bg-destructive/20 border-destructive/30">
                  <AlertCircleIcon className="h-4 w-4 text-destructive" />
                  <AlertTitle className="text-destructive">Error</AlertTitle>
                  <AlertDescription className="text-destructive/90">{error}</AlertDescription>
                </Alert>
              )}

              <Button
                className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
                onClick={importWallet}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin mr-2"></div>
                    Importing...
                  </>
                ) : (
                  <>
                    <ImportIcon className="mr-2 h-4 w-4" /> Import Wallet
                  </>
                )}
              </Button>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
      <CardFooter className="relative z-10">
        <p className="text-xs text-tech-glow/50 text-center w-full">
          Connected to Sui {isConnected ? "Testnet" : "Network"}
        </p>
      </CardFooter>
    </Card>
  )
}
