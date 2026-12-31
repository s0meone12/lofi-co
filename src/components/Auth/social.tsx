'use client'
import React, { useEffect, useState } from 'react'
import { getProviders, signIn } from "next-auth/react"
import {FcGoogle} from "react-icons/fc"
import {FaGithub} from "react-icons/fa"
import { Button } from '../ui/button'
import { CardFooter } from '../ui/card'
import { DEFAULT_LOGIN_REDIRECT } from '@/routes'

const OAUTH_PROVIDERS = [
  { id: "google", label: "Continue with Google", Icon: FcGoogle },
  { id: "github", label: "Continue with GitHub", Icon: FaGithub },
]

export const Social = () => {
  const [configured, setConfigured] = useState<string[]>([])

  useEffect(() => {
    getProviders().then((providers) => setConfigured(Object.keys(providers ?? {})))
  }, [])

  const available = OAUTH_PROVIDERS.filter(({ id }) => configured.includes(id))
  if (available.length === 0) return null

  return (
    <CardFooter>
      <div className='flex items-center w-full gap-x-2'>
        {available.map(({ id, label, Icon }) => (
          <Button
              key={id}
              size="lg"
              className='w-full'
              variant="outline"
              aria-label={label}
              onClick={() => signIn(id, { redirectTo: DEFAULT_LOGIN_REDIRECT })}
          >
              <Icon className='h-5 w-5'/>
          </Button>
        ))}
      </div>
    </CardFooter>
  )
}
