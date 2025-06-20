"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Wallet, Copy, Eye, EyeOff, Plus, Import } from "lucide-react"
import { getWalletData } from "@/lib/actions/wallet-actions"
import { blockchain } from "@/services/blockchain-service-factory"
import type { SuiTransaction } from "@/services/sui-blockchain-service"
import { toast } from "sonner"

interface WalletClientProps {
  initialUser: any
}

export function WalletClient({ initialUser }: WalletClientProps) {
  const [user] = useState(initialUser)
  const [walletAddress, setWalletAddress] = useState<string>("")
  const [balance, setBalance] = useState<string>("0.00")
  const [transactions, setTransactions] = useState<SuiTransaction[]>([])
  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [privateKey, setPrivateKey] = useState<string>("")
  const [showPrivateKey, setShowPrivateKey] = useState<boolean>(false)
  const [newWallet, setNewWallet] = useState<{ address: string; privateKey: string } | null>(null)

  // Load wallet data on component mount
  useEffect(() => {
    loadWalletData()
  }, [])

  const loadWalletData = async () => {
    try {
      const data = await getWalletData()
      if (data.walletAddress) {
        setWalletAddress(data.walletAddress)
        setBalance(data.balance || "0.00")
        setTransactions(data.transactions || [])
        setIsConnected(true)
      }
    } catch (error) {
      console.error("Error loading wallet data:", error)
    }
  }

  const handleCreateWallet = async () => {
    setIsLoading(true)
    try {
      const wallet = blockchain.createWallet()
      setNewWallet(wallet)
      toast.success("New wallet created successfully!")
    } catch (error) {
      console.error("Error creating wallet:", error)
      toast.error("Failed to create wallet")
    } finally {
      setIsLoading(false)
    }
  }

  const handleConnectWallet = async (keyToUse?: string) => {
    const key = keyToUse || privateKey
    if (!key) {
      toast.error("Please enter a private key")
      return
    }

    setIsLoading(true)
    try {
      const success = blockchain.connectWithPrivateKey(key)
      if (success) {
        const address = await blockchain.getAddress()
        if (address) {
          setWalletAddress(address)
          setIsConnected(true)

          // Fetch balance and transactions
          const { totalBalance } = await blockchain.getBalance(address)
          const suiBalance = Number(totalBalance) / 1_000_000_000
          setBalance(suiBalance.toFixed(2))

          const txHistory = await blockchain.getTransactionHistory(address)
          setTransactions(txHistory)

          toast.success("Wallet connected successfully!")
          setPrivateKey("")
          setNewWallet(null)
        }
      } else {
        toast.error("Failed to connect wallet. Please check your private key.")
      }
    } catch (error) {
      console.error("Error connecting wallet:", error)
      toast.error("Failed to connect wallet")
    } finally {
      setIsLoading(false)
    }
  }

  const handleImportWallet = async () => {
    if (!privateKey) {
      toast.error("Please enter a private key")
      return
    }

    setIsLoading(true)
    try {
      const result = blockchain.importWallet(privateKey)
      if (result.success && result.address) {
        await handleConnectWallet(privateKey)
      } else {
        toast.error(result.error || "Failed to import wallet")
      }
    } catch (error) {
      console.error("Error importing wallet:", error)
      toast.error("Failed to import wallet")
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`${label} copied to clipboard!`)
    } catch (error) {
      console.error("Failed to copy:", error)
      toast.error("Failed to copy to clipboard")
    }
  }

  const truncateAddress = (address: string) => {
    if (!address) return ""
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      {!isConnected ? (
        <Card className="border border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-tech-mint flex items-center">
              <Wallet className="mr-2 h-5 w-5" />
              Connect Wallet
            </CardTitle>
            <CardDescription className="text-tech-mint/70">
              Create a new wallet or import an existing one to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="create" className="space-y-4">
              <TabsList className="grid w-full grid-cols-2 bg-tech-dark border border-tech-green/30">
                <TabsTrigger
                  value="create"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
                >
                  Create New
                </TabsTrigger>
                <TabsTrigger
                  value="import"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
                >
                  Import Existing
                </TabsTrigger>
              </TabsList>

              <TabsContent value="create" className="space-y-4">
                {newWallet ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-tech-dark/50 border border-tech-green/30 rounded-lg">
                      <h3 className="text-sm font-medium text-tech-mint mb-2">New Wallet Created</h3>
                      <div className="space-y-2">
                        <div>
                          <Label className="text-xs text-tech-mint/70">Address</Label>
                          <div className="flex items-center space-x-2">
                            <code className="text-xs bg-tech-dark p-2 rounded flex-1 text-tech-mint">
                              {newWallet.address}
                            </code>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(newWallet.address, "Address")}
                              className="text-tech-mint hover:text-tech-emerald"
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs text-tech-mint/70">Private Key</Label>
                          <div className="flex items-center space-x-2">
                            <code className="text-xs bg-tech-dark p-2 rounded flex-1 text-tech-mint">
                              {showPrivateKey ? newWallet.privateKey : "•".repeat(64)}
                            </code>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setShowPrivateKey(!showPrivateKey)}
                              className="text-tech-mint hover:text-tech-emerald"
                            >
                              {showPrivateKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(newWallet.privateKey, "Private Key")}
                              className="text-tech-mint hover:text-tech-emerald"
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleConnectWallet(newWallet.privateKey)}
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-gradient-start to-gradient-mid hover:from-gradient-mid hover:to-gradient-end"
                    >
                      {isLoading ? "Connecting..." : "Connect This Wallet"}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-tech-mint/70">
                      Create a new Sui wallet to start using the blockchain features.
                    </p>
                    <Button
                      onClick={handleCreateWallet}
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-gradient-start to-gradient-mid hover:from-gradient-mid hover:to-gradient-end"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      {isLoading ? "Creating..." : "Create New Wallet"}
                    </Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="import" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="privateKey" className="text-tech-mint">
                      Private Key
                    </Label>
                    <Input
                      id="privateKey"
                      type="password"
                      placeholder="Enter your private key (hex format)"
                      value={privateKey}
                      onChange={(e) => setPrivateKey(e.target.value)}
                      className="bg-tech-dark border-tech-green/30 text-tech-mint"
                    />
                  </div>
                  <Button
                    onClick={handleImportWallet}
                    disabled={isLoading || !privateKey}
                    className="w-full bg-gradient-to-r from-gradient-start to-gradient-mid hover:from-gradient-mid hover:to-gradient-end"
                  >
                    <Import className="mr-2 h-4 w-4" />
                    {isLoading ? "Importing..." : "Import & Connect Wallet"}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="transactions" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 bg-tech-dark border border-tech-green/30">
            <TabsTrigger
              value="transactions"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
            >
              Transactions
            </TabsTrigger>
            <TabsTrigger
              value="assets"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
            >
              Assets
            </TabsTrigger>
          </TabsList>

          <TabsContent value="transactions">
            <Card className="border border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-tech-mint">Transaction History</CardTitle>
                <CardDescription className="text-tech-mint/70">
                  Your recent transactions on the Sui blockchain
                </CardDescription>
                <div className="flex items-center justify-between pt-2">
                  <div className="text-sm text-tech-mint/70">Connected: {truncateAddress(walletAddress)}</div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(walletAddress, "Address")}
                    className="text-tech-mint hover:text-tech-emerald"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-tech-mint/70">No transactions found</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="p-3 bg-tech-dark/50 border border-tech-green/30 rounded-lg hover:bg-tech-green/10 transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium text-tech-mint">
                              {tx.amount > 0
                                ? `+${tx.amount} SUI`
                                : tx.amount === 0
                                  ? "Transaction"
                                  : `${tx.amount} SUI`}
                            </p>
                            <p className="text-xs text-tech-mint/70">
                              {tx.package_id !== "unknown" ? `Package: ${tx.package_id.substring(0, 8)}...` : ""}
                            </p>
                            <p className="text-xs text-tech-mint/50">{new Date(tx.created_at).toLocaleString()}</p>
                          </div>
                          <div className="flex flex-col items-end">
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${
                                tx.status === "completed"
                                  ? "bg-brand-green/20 text-brand-green"
                                  : tx.status === "pending"
                                    ? "bg-tech-green/20 text-tech-mint"
                                    : "bg-tech-dark/50 text-tech-mint/70"
                              }`}
                            >
                              {tx.status}
                            </span>
                            <a
                              href={`https://explorer.sui.io/txblock/${tx.transaction_hash}?network=testnet`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-tech-emerald hover:text-tech-teal mt-1"
                            >
                              View on Explorer
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assets">
            <Card className="border border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-tech-mint">Assets</CardTitle>
                <CardDescription className="text-tech-mint/70">
                  Your tokens and NFTs on the Sui blockchain
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-tech-dark/50 border border-tech-green/30 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-tech-green to-tech-emerald flex items-center justify-center mr-3">
                          <span className="text-white font-bold">SUI</span>
                        </div>
                        <div>
                          <p className="font-medium text-tech-mint">Sui Token</p>
                          <p className="text-sm text-tech-mint/70">Native token</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-white">{balance} SUI</p>
                        <p className="text-xs text-tech-mint/70">
                          ≈ ${(Number.parseFloat(balance) * 1.25).toFixed(2)} USD
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-tech-dark/50 border border-tech-green/30 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-green to-tech-emerald flex items-center justify-center mr-3">
                          <span className="text-white font-bold">RP</span>
                        </div>
                        <div>
                          <p className="font-medium text-tech-mint">Resend-it Package NFT</p>
                          <p className="text-sm text-tech-mint/70">Reusable Package #1</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-tech-mint">1 NFT</p>
                        <a href="#" className="text-xs text-tech-emerald hover:text-tech-teal">
                          View Details
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
