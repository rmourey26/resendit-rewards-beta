"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CopyIcon, ExternalLinkIcon, WalletIcon, RefreshCwIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { blockchain } from "@/services/blockchain-service-factory"

interface WalletCardProps {
  userId: string
}

export function WalletCard({ userId }: WalletCardProps) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [balance, setBalance] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [initialized, setInitialized] = useState<boolean>(false)
  const { toast } = useToast()

  const fetchBalance = useCallback(async (address: string) => {
    try {
      const { totalBalance } = await blockchain.getBalance(address)
      // Convert from MIST to SUI (1 SUI = 10^9 MIST)
      const suiBalance = Number(totalBalance) / 1_000_000_000
      setBalance(suiBalance.toFixed(2))
    } catch (error) {
      console.error("Error fetching balance:", error)
      setBalance("0.00")
    }
  }, [])

  const checkWalletConnection = useCallback(async () => {
    if (isLoading) return

    setIsLoading(true)
    try {
      const address = await blockchain.getAddress()
      if (address) {
        setWalletAddress(address)
        setIsConnected(true)
        await fetchBalance(address)
      } else {
        setIsConnected(false)
        setWalletAddress(null)
        setBalance(null)
      }
    } catch (error) {
      console.error("Error checking wallet connection:", error)
      setIsConnected(false)
      setWalletAddress(null)
      setBalance(null)
    } finally {
      setIsLoading(false)
    }
  }, [isLoading, fetchBalance])

  useEffect(() => {
    if (initialized) return

    const initializeWallet = async () => {
      await checkWalletConnection()
      setInitialized(true)
    }

    initializeWallet()
  }, [initialized, checkWalletConnection])

  const refreshBalance = useCallback(async () => {
    if (!walletAddress || isLoading) return

    setIsLoading(true)
    await fetchBalance(walletAddress)
    setIsLoading(false)

    toast({
      title: "Balance Updated",
      description: "Your wallet balance has been refreshed",
    })
  }, [walletAddress, isLoading, fetchBalance, toast])

  const copyToClipboard = useCallback(() => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress)
      toast({
        title: "Address copied",
        description: "Wallet address copied to clipboard",
      })
    }
  }, [walletAddress, toast])

  return (
    <Card className="border border-tech-indigo/30 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-tech-purple/20 via-tech-blue/10 to-transparent"></div>
      <CardHeader className="relative z-10">
        <CardTitle className="text-tech-glow flex items-center">
          <WalletIcon className="h-5 w-5 mr-2 text-brand-green" />
          Sui Wallet
        </CardTitle>
        <CardDescription className="text-tech-glow/70">Your blockchain wallet</CardDescription>
      </CardHeader>
      <CardContent className="relative z-10">
        {isConnected && walletAddress ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <div className="text-3xl font-bold text-white glow-text flex items-center">
                {isLoading ? (
                  <div className="w-6 h-6 rounded-full border-2 border-tech-neon border-t-transparent animate-spin mr-2"></div>
                ) : (
                  <>
                    {balance}
                    <span className="ml-1 text-lg">SUI</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="ml-2 h-6 w-6 hover:bg-tech-indigo/20"
                      onClick={refreshBalance}
                      disabled={isLoading}
                    >
                      <RefreshCwIcon className="h-4 w-4 text-tech-neon" />
                    </Button>
                  </>
                )}
              </div>
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-tech-purple to-tech-blue flex items-center justify-center">
                <WalletIcon className="h-5 w-5 text-white" />
              </div>
            </div>

            <div className="p-2 bg-tech-dark/50 border border-tech-indigo/30 rounded-lg flex items-center justify-between mb-4 backdrop-blur-sm">
              <div className="text-sm font-mono truncate text-tech-glow">
                {walletAddress.substring(0, 6)}...{walletAddress.substring(walletAddress.length - 4)}
              </div>
              <div className="flex space-x-2">
                <Button variant="ghost" size="icon" onClick={copyToClipboard} className="hover:bg-tech-indigo/20">
                  <CopyIcon className="h-4 w-4 text-tech-neon" />
                </Button>
                <Button variant="ghost" size="icon" asChild className="hover:bg-tech-indigo/20">
                  <a
                    href={`https://explorer.sui.io/address/${walletAddress}?network=testnet`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLinkIcon className="h-4 w-4 text-tech-neon" />
                  </a>
                </Button>
              </div>
            </div>

            <Button className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300">
              Send SUI
            </Button>
          </>
        ) : (
          <div className="text-center p-4">
            <WalletIcon className="mx-auto h-12 w-12 text-tech-glow/40 mb-4" />
            <p className="mb-4 text-tech-glow">No wallet connected</p>
            <Button
              asChild
              className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
            >
              <a href="/wallet">Connect Wallet</a>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
