import { useEffect, useState } from 'react'
import { SettingsAccount } from '@kolkrabbi/kol-shell'
import { useAccount, updateAccount, mintInvite, listInviteRequests, inviteFromRequest } from '../../library/libraryApi.js'
import { toAvatar } from './avatar.js'

/* PROFILE (plan 56, 2026-11-27): Settings' first section while signed in (then Invites). The rows are KOL's
   SettingsAccount (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.16); the account is fxr's (PATCH /api/me, the invites).
   Signed out, nothing is drawn. `touch`: the phone's rows (mobile/screens/ScreenSettings.jsx). */
export default function Profile({ touch = false }) {
  const account = useAccount()
  const [requests, setRequests] = useState([])
  useEffect(() => { if (account) listInviteRequests().then(setRequests).catch(() => setRequests([])) }, [account?.id])
  return (
    <SettingsAccount account={account} touch={touch} requests={requests}
      onName={(name) => updateAccount({ name })}
      onPicture={async (file) => updateAccount({ avatar: await toAvatar(file) })}
      onRemovePicture={() => updateAccount({ avatar: null })}
      onNewLink={async () => (await mintInvite()).url}
      onInvite={async (id) => (await inviteFromRequest(id)).url} />
  )
}
