import { $, $$, toast } from '../lib/utils.js'
import { configured } from '../lib/supabase.js'
import { signIn, signUp } from '../services/auth.js'

let mode = 'in'
const err = m => { $('#err').textContent = m }
const NOKEYS = 'Supabase keys are not set. Fill in .env and restart npm run dev.'

function setMode(m) {
  mode = m
  $$('.tabs .b').forEach(b => b.classList.toggle('on', b.dataset.mode === m))
  $('#go').textContent = m === 'up' ? 'Create account' : 'Sign in'
  err('')
}

export function showAuth(msg, m = 'in') {
  $('#mm').textContent = msg || 'Sign in to keep unlimited flags.'
  setMode(m)
  if (!configured) err(NOKEYS)
  $('#modal').hidden = false; $('#u').focus()
}

async function submit() {
  const email = $('#u').value.trim(), pw = $('#pw').value
  if (!configured) return err(NOKEYS)
  if (!/^\S+@\S+\.\S+$/.test(email)) return err('Enter a valid email.')
  if (pw.length < 6) return err('Password needs at least 6 characters.')
  $('#go').disabled = true
  const { data, error } = await (mode === 'up' ? signUp : signIn)(email, pw)
  $('#go').disabled = false
  if (error) return err(error.message)
  if (mode === 'up' && !data.session) { err(''); $('#mm').textContent = 'Check your email to confirm your account, then sign in.'; return }
  $('#modal').hidden = true; $('#pw').value = ''; toast('Welcome!')
}

export function initAuthModal() {
  $('.tabs').addEventListener('click', e => { if (e.target.dataset.mode) setMode(e.target.dataset.mode) })
  $('#mx').onclick = () => { $('#modal').hidden = true }
  $('#go').onclick = submit
  $('#pw').addEventListener('keydown', e => { if (e.key === 'Enter') submit() })
}
