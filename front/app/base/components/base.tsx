'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { ApiError, connectOrdersSocket, fetchOrders, type OrderDto } from '@/src/etesalat'

interface RideData {
  id: string
  date: string
  rider: string
  driver: string
  fare: number
  vehicleCategory: string
  status: string
  rideNow: boolean
  preBooking: boolean
  pickupLocation?: string
  dropoffLocation?: string
  driverPhone?: string
  riderPhone?: string
  paymentMethod?: string
}

const formatDate = (value?: string): string => {
  if (!value) {
    return '-'
  }

  try {
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value))
  } catch {
    return value
  }
}

const mapOrderToRide = (order: OrderDto): RideData => {
  const status = order.is_active ? 'Arrived' : 'Booked'
  const planName = order.plan?.name || 'Standard'

  return {
    id: order.id,
    date: formatDate(order.created_at || order.start_plane_at),
    rider: order.user?.full_name || order.user?.username || 'کاربر',
    driver: 'سیستم',
    fare: order.plan?.price || 0,
    vehicleCategory: planName,
    status,
    rideNow: order.is_active,
    preBooking: !order.is_active,
  }
}

export default function BasePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [filterTime, setFilterTime] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [ridesData, setRidesData] = useState<RideData[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const loadOrders = async (signal?: AbortSignal) => {
    try {
      setLoading(true)
      setErrorMessage('')
      const orders = await fetchOrders(signal)
      setRidesData(orders.map(mapOrderToRide))
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'خطا در دریافت اطلاعات سفارش‌ها از بک‌اند.'
      setErrorMessage(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    void loadOrders(controller.signal)

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    const socketCleanup = connectOrdersSocket({
      onMessage: () => {
        void loadOrders()
      },
      onError: (errorText) => {
        setErrorMessage(errorText)
      },
    })

    return () => {
      socketCleanup?.()
    }
  }, [])

  const filteredRides = useMemo(() => ridesData.filter((ride) => {
    const matchesSearch =
      ride.rider.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ride.driver.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ride.id.includes(searchQuery)
    return matchesSearch
  }), [ridesData, searchQuery])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Arrived':
        return 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400'
      case 'Canceled':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
      case 'Booked':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
    }
  }

  const getCategoryColor = (category: string) => {
    if (category === 'Sedan') {
      return 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400'
    }
    return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
  }

  return (
    <div className="flex-1 p-6 bg-gray-50 dark:bg-gray-950 min-h-screen">
      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Searching for..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button
          onClick={() => setFilterTime('')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterTime === ''
              ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
              : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          Time
        </button>
        <button
          onClick={() => setFilterDate('')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterDate === ''
              ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
              : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          Date
        </button>
        <button className="px-4 py-2 rounded-lg text-sm font-medium bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          2D
        </button>
        <button className="px-4 py-2 rounded-lg text-sm font-medium bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          Manager
        </button>
        <button className="px-4 py-2 rounded-lg text-sm font-medium bg-purple-600 dark:bg-purple-700 text-white hover:bg-purple-700 dark:hover:bg-purple-600 transition-colors flex items-center gap-2">
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            />
          </svg>
          Filter
        </button>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
        {loading && (
          <div className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
            در حال دریافت داده‌ها از سرور...
          </div>
        )}
        {!loading && errorMessage && (
          <div className="px-6 py-4 text-sm text-red-600 dark:text-red-400">
            {errorMessage}
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  S.No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Rider
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Driver
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Fare
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Vehicle category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Ride now
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Pre-booking
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              {filteredRides.map((ride) => (
                <React.Fragment key={ride.id}>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {ride.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {ride.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {ride.rider}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {ride.driver}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {ride.fare.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(
                          ride.vehicleCategory
                        )}`}
                      >
                        {ride.vehicleCategory}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          ride.status
                        )}`}
                      >
                        {ride.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {ride.rideNow ? 'Yes' : 'No'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {ride.preBooking ? 'Yes' : 'No'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() =>
                          setExpandedRow(
                            expandedRow === ride.id ? null : ride.id
                          )
                        }
                        className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                  {expandedRow === ride.id && ride.pickupLocation && (
                    <tr>
                      <td colSpan={10} className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Map placeholder */}
                          <div className="bg-gray-200 dark:bg-gray-700 rounded-lg h-32 flex items-center justify-center">
                            <div className="text-center">
                              <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                🗺️ Map View
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-500">
                                {ride.pickupLocation} → {ride.dropoffLocation}
                              </div>
                            </div>
                          </div>
                          {/* Details */}
                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium text-gray-700 dark:text-gray-300">
                                Driver:
                              </span>{' '}
                              <span className="text-gray-600 dark:text-gray-400">
                                {ride.driver}
                              </span>
                            </div>
                            {ride.driverPhone && (
                              <div>
                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                  Driver phone:
                                </span>{' '}
                                <span className="text-gray-600 dark:text-gray-400">
                                  {ride.driverPhone}
                                </span>
                              </div>
                            )}
                            {ride.riderPhone && (
                              <div>
                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                  Rider phone:
                                </span>{' '}
                                <span className="text-gray-600 dark:text-gray-400">
                                  {ride.riderPhone}
                                </span>
                              </div>
                            )}
                            {ride.paymentMethod && (
                              <div>
                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                  Payment method:
                                </span>{' '}
                                <span className="text-gray-600 dark:text-gray-400">
                                  {ride.paymentMethod}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {!loading && filteredRides.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-6 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                    موردی برای نمایش وجود ندارد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
