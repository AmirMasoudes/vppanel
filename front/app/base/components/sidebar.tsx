'use client'

import React, { useState } from 'react'
import { useTheme } from '../hooks/useTheme'

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

export default function Sidebar({ isOpen, onToggle, collapsed: externalCollapsed, onCollapsedChange }: SidebarProps) {
  const { theme, toggleTheme } = useTheme()
  const [activeItem, setActiveItem] = useState('Dashboard')
  const [internalCollapsed, setInternalCollapsed] = useState(false)
  
  const collapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed
  
  const setCollapsed = (value: boolean) => {
    if (onCollapsedChange) {
      onCollapsedChange(value)
    } else {
      setInternalCollapsed(value)
    }
  }

  const menuItems = [
    { id: 'Dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'Rides', label: 'Rides', icon: 'rides' },
    { id: 'Pre-booking', label: 'Pre-booking', icon: 'calendar' },
    { id: 'Cars', label: 'Cars', icon: 'cars' },
    { id: 'Users', label: 'Users', icon: 'users' },
    { id: 'Google view', label: 'Google view', icon: 'map' },
  ]

  const getIcon = (iconName: string, isCollapsed: boolean = false) => {
    const iconClass = isCollapsed ? 'w-5 h-5 text-white' : 'w-5 h-5 text-white'
    switch (iconName) {
      case 'dashboard':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        )
      case 'rides':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
          </svg>
        )
      case 'calendar':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        )
      case 'cars':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
          </svg>
        )
      case 'users':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        )
      case 'map':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        )
      default:
        return null
    }
  }

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full z-50 transition-all duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${
          collapsed ? 'w-20' : 'w-64'
        } backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 border-r border-white/20 dark:border-gray-700/30`}
      >
        {/* Toggle Tab Button - On the right edge */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute top-1/2 -right-4 transform -translate-y-1/2 z-10 w-8 h-16 bg-gradient-to-br from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800 rounded-r-lg flex items-center justify-center shadow-lg transition-all duration-300 group"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg 
            className={`w-5 h-5 text-white transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>

        <div className={`flex flex-col h-full ${collapsed ? 'px-3 py-4' : 'p-6'} transition-all`}>
          {/* Logo */}
          <div className="flex items-center justify-center mb-8">
            <div className={`${collapsed ? 'w-10 h-10' : 'w-12 h-12'} bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg flex items-center justify-center flex-shrink-0 transition-all shadow-lg`}>
              <svg className={`${collapsed ? 'w-6 h-6' : 'w-7 h-7'} text-white transition-all`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
              </svg>
            </div>
            {!collapsed && (
              <h1 className="ml-3 text-xl font-bold text-gray-900 dark:text-white whitespace-nowrap">
                Cabtaxi
              </h1>
            )}
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1">
            <ul className="space-y-2">
              {menuItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveItem(item.id)}
                    className={`w-full flex items-center ${
                      collapsed ? 'justify-center' : 'gap-3'
                    } ${collapsed ? 'px-2 py-2' : 'px-4 py-3'} rounded-lg transition-all relative group ${
                      activeItem === item.id
                        ? 'bg-gradient-to-r from-purple-500/20 to-purple-600/20 dark:from-purple-500/30 dark:to-purple-600/30'
                        : 'hover:bg-white/20 dark:hover:bg-gray-800/50'
                    }`}
                    title={collapsed ? item.label : ''}
                  >
                    <div className={`flex items-center justify-center ${collapsed ? 'w-10 h-10' : 'w-8 h-8'} rounded-lg ${
                      activeItem === item.id
                        ? 'bg-gradient-to-br from-purple-500 to-purple-700 shadow-md'
                        : 'bg-gray-500/20 dark:bg-gray-700/30 group-hover:bg-purple-500/30'
                    } transition-all`}>
                      {getIcon(item.icon, collapsed)}
                    </div>
                    {!collapsed && (
                      <span className={`font-medium transition-opacity ${
                        activeItem === item.id
                          ? 'text-purple-600 dark:text-purple-400'
                          : 'text-gray-700 dark:text-gray-300'
                      }`}>
                        {item.label}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Settings & Logout */}
          <div className="space-y-3 pt-4 border-t border-white/20 dark:border-gray-700/30">
            <button
              onClick={() => {
                // Settings button action - can be customized later
                console.log('Settings clicked')
              }}
              className={`w-full flex items-center ${
                collapsed ? 'justify-center' : 'gap-3'
              } ${collapsed ? 'px-2 py-2' : 'px-4 py-3'} rounded-lg hover:bg-white/20 dark:hover:bg-gray-800/50 transition-all group`}
              title={collapsed ? 'Settings' : ''}
            >
              <div className={`flex items-center justify-center ${collapsed ? 'w-10 h-10' : 'w-8 h-8'} rounded-lg bg-gray-500/20 dark:bg-gray-700/30 group-hover:bg-purple-500/30 transition-all`}>
                <svg className={`${collapsed ? 'w-5 h-5' : 'w-5 h-5'} text-white transition-all`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              {!collapsed && (
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  Settings
                </span>
              )}
            </button>
            <button 
              className={`w-full flex items-center ${
                collapsed ? 'justify-center' : 'gap-3'
              } ${collapsed ? 'px-2 py-2' : 'px-4 py-3'} rounded-lg hover:bg-red-500/20 dark:hover:bg-red-900/20 transition-all group`}
              title={collapsed ? 'Log out' : ''}
            >
              <div className={`flex items-center justify-center ${collapsed ? 'w-10 h-10' : 'w-8 h-8'} rounded-lg bg-red-500/20 dark:bg-red-900/30 group-hover:bg-red-500/40 transition-all`}>
                <svg className={`${collapsed ? 'w-5 h-5' : 'w-5 h-5'} text-white transition-all`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </div>
              {!collapsed && (
                <span className="font-medium text-red-600 dark:text-red-400">Log out</span>
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

