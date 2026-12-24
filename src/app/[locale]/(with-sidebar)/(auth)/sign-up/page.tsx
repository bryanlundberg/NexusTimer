import AuthLegalNotice from '@/features/authentication/ui/AuthLegalNotice'
import SignUpScreen from '@/features/authentication/ui/SignUpScreen'

export default function SignUpPage() {
  return <SignUpScreen legalNotice={<AuthLegalNotice />} />
}
