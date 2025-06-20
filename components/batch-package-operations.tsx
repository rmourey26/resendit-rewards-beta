"use client"

import { useState, useEffect } from "react"
import { useCurrentAccount } from "@mysten/dapp-kit"
import { useSuiContractService } from "@/services/sui-contract-service"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, AlertCircle, CheckCircle, RefreshCw, Package, ArrowRight } from "lucide-react"
import Link from "next/link"
import { getExplorerUrl, truncateAddress } from "@/lib/sui/utils"
import { supabaseClient } from "@/lib/supabase/client"

interface PackageItem {
  id: string
  name: string
  package_id: string
  blockchain_object_id: string
  status: string
  reward_amount: number
}

export function BatchPackageOperations() {
  const [packages, setPackages] = useState<PackageItem[]>([])
  const [selectedPackages, setSelectedPackages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [transactionHash, setTransactionHash] = useState<string | null>(null)
  const [operation, setOperation] = useState<string | null>(null)

  const account = useCurrentAccount()
  const contractService = useSuiContractService()

  // Fetch packages from Supabase
  useEffect(() => {
    async function fetchPackages() {
      try {
        const { data: userData } = await supabaseClient.auth.getUser()
        if (!userData.user) return

        const { data } = await supabaseClient
          .from("reusable_packaging")
          .select("*")
          .eq("user_id", userData.user.id)
          .not("blockchain_object_id", "is", null)
          .order("created_at", { ascending: false })

        setPackages(data || [])
      } catch (error) {
        console.error("Error fetching packages:", error)
      }
    }

    fetchPackages()
  }, [])

  const handleSelectPackage = (packageId: string) => {
    setSelectedPackages((prev) =>
      prev.includes(packageId) ? prev.filter((id) => id !== packageId) : [...prev, packageId],
    )
  }

  const handleSelectAll = () => {
    if (selectedPackages.length === packages.length) {
      setSelectedPackages([])
    } else {
      setSelectedPackages(packages.map((pkg) => pkg.blockchain_object_id))
    }
  }

  const handleBatchRequestReturns = async () => {
    if (!account || selectedPackages.length === 0) return

    setLoading(true)
    setError(null)
    setSuccess(null)
    setOperation("request_return")

    try {
      // Filter packages that are in active status
      const activePackages = packages
        .filter((pkg) => pkg.status === "active" && selectedPackages.includes(pkg.blockchain_object_id))
        .map((pkg) => pkg.blockchain_object_id)

      if (activePackages.length === 0) {
        setError("No active packages selected")
        setLoading(false)
        return
      }

      const result = await contractService.batchRequestReturns(activePackages, account.address)

      if (result.success) {
        setSuccess(`Successfully requested returns for ${activePackages.length} packages!`)
        setTransactionHash(result.transactionHash || null)

        // Update local state
        setPackages((prev) =>
          prev.map((pkg) =>
            activePackages.includes(pkg.blockchain_object_id) ? { ...pkg, status: "pending_return" } : pkg,
          ),
        )
      } else {
        setError(result.error || "Failed to request returns")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleBatchProcessReturns = async () => {
    if (!account || selectedPackages.length === 0) return

    setLoading(true)
    setError(null)
    setSuccess(null)
    setOperation("process_return")

    try {
      // Filter packages that are in pending_return status
      const pendingPackages = packages
        .filter((pkg) => pkg.status === "pending_return" && selectedPackages.includes(pkg.blockchain_object_id))
        .map((pkg) => pkg.blockchain_object_id)

      if (pendingPackages.length === 0) {
        setError("No pending return packages selected")
        setLoading(false)
        return
      }

      const result = await contractService.batchProcessReturns(pendingPackages, account.address, account.address)

      if (result.success) {
        setSuccess(`Successfully processed returns for ${pendingPackages.length} packages!`)
        setTransactionHash(result.transactionHash || null)

        // Update local state
        setPackages((prev) =>
          prev.map((pkg) =>
            pendingPackages.includes(pkg.blockchain_object_id) ? { ...pkg, status: "in_transit_return" } : pkg,
          ),
        )
      } else {
        setError(result.error || "Failed to process returns")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleBatchCompleteReturns = async () => {
    if (!account || selectedPackages.length === 0) return

    setLoading(true)
    setError(null)
    setSuccess(null)
    setOperation("complete_return")

    try {
      // Filter packages that are in in_transit_return status
      const inTransitPackages = packages
        .filter((pkg) => pkg.status === "in_transit_return" && selectedPackages.includes(pkg.blockchain_object_id))
        .map((pkg) => pkg.blockchain_object_id)

      if (inTransitPackages.length === 0) {
        setError("No in-transit packages selected")
        setLoading(false)
        return
      }

      const result = await contractService.batchCompleteReturns(inTransitPackages, account.address)

      if (result.success) {
        setSuccess(`Successfully completed returns for ${inTransitPackages.length} packages!`)
        setTransactionHash(result.transactionHash || null)

        // Update local state
        setPackages((prev) =>
          prev.map((pkg) =>
            inTransitPackages.includes(pkg.blockchain_object_id) ? { ...pkg, status: "returned" } : pkg,
          ),
        )
      } else {
        setError(result.error || "Failed to complete returns")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleBatchReactivatePackages = async () => {
    if (!account || selectedPackages.length === 0) return

    setLoading(true)
    setError(null)
    setSuccess(null)
    setOperation("reactivate")

    try {
      // Filter packages that are in returned status
      const returnedPackages = packages
        .filter((pkg) => pkg.status === "returned" && selectedPackages.includes(pkg.blockchain_object_id))
        .map((pkg) => pkg.blockchain_object_id)

      if (returnedPackages.length === 0) {
        setError("No returned packages selected")
        setLoading(false)
        return
      }

      const result = await contractService.batchReactivatePackages(returnedPackages, account.address)

      if (result.success) {
        setSuccess(`Successfully reactivated ${returnedPackages.length} packages!`)
        setTransactionHash(result.transactionHash || null)

        // Update local state
        setPackages((prev) =>
          prev.map((pkg) => (returnedPackages.includes(pkg.blockchain_object_id) ? { ...pkg, status: "active" } : pkg)),
        )
      } else {
        setError(result.error || "Failed to reactivate packages")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred")
    } finally {
      setLoading(false)
    }
  }

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500">Active</Badge>
      case "pending_return":
        return <Badge className="bg-yellow-500">Pending Return</Badge>
      case "in_transit_return":
        return <Badge className="bg-blue-500">In Transit</Badge>
      case "returned":
        return <Badge className="bg-purple-500">Returned</Badge>
      default:
        return <Badge>Unknown</Badge>
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Batch Package Operations</CardTitle>
        <CardDescription>Process multiple packages in a single transaction</CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <AlertTitle className="text-green-700">Success</AlertTitle>
            <AlertDescription className="text-green-600">
              {success}
              {transactionHash && (
                <div className="mt-2">
                  <Link
                    href={getExplorerUrl(transactionHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View transaction on explorer
                  </Link>
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="select-all"
              checked={selectedPackages.length === packages.length && packages.length > 0}
              onCheckedChange={handleSelectAll}
            />
            <label
              htmlFor="select-all"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Select All
            </label>
          </div>

          <div className="border rounded-md">
            <div className="grid grid-cols-12 gap-4 p-4 font-medium border-b">
              <div className="col-span-1"></div>
              <div className="col-span-3">Name</div>
              <div className="col-span-3">Package ID</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-3">Reward</div>
            </div>
            <div className="divide-y">
              {packages.length === 0 ? (
                <div className="p-4 text-center text-gray-500">No packages found</div>
              ) : (
                packages.map((pkg) => (
                  <div key={pkg.blockchain_object_id} className="grid grid-cols-12 gap-4 p-4 items-center">
                    <div className="col-span-1">
                      <Checkbox
                        id={pkg.blockchain_object_id}
                        checked={selectedPackages.includes(pkg.blockchain_object_id)}
                        onCheckedChange={() => handleSelectPackage(pkg.blockchain_object_id)}
                      />
                    </div>
                    <div className="col-span-3">{pkg.name}</div>
                    <div className="col-span-3 text-sm text-gray-500">{truncateAddress(pkg.package_id)}</div>
                    <div className="col-span-2">{renderStatusBadge(pkg.status)}</div>
                    <div className="col-span-3">{pkg.reward_amount} SUI</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button
          onClick={handleBatchRequestReturns}
          disabled={loading || !account || selectedPackages.length === 0}
          className="flex-1"
        >
          {loading && operation === "request_return" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" />
          )}
          Request Returns
        </Button>
        <Button
          onClick={handleBatchProcessReturns}
          disabled={loading || !account || selectedPackages.length === 0}
          className="flex-1"
        >
          {loading && operation === "process_return" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="mr-2 h-4 w-4" />
          )}
          Process Returns
        </Button>
        <Button
          onClick={handleBatchCompleteReturns}
          disabled={loading || !account || selectedPackages.length === 0}
          className="flex-1"
        >
          {loading && operation === "complete_return" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle className="mr-2 h-4 w-4" />
          )}
          Complete Returns
        </Button>
        <Button
          onClick={handleBatchReactivatePackages}
          disabled={loading || !account || selectedPackages.length === 0}
          className="flex-1"
        >
          {loading && operation === "reactivate" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Package className="mr-2 h-4 w-4" />
          )}
          Reactivate Packages
        </Button>
      </CardFooter>
    </Card>
  )
}
