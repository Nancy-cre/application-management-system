interface Props {
  message: string | null
}

function ErrorMessage({ message }: Props) {
  if (!message) return null
  return <div className="error-message" role="alert">{message}</div>
}

export default ErrorMessage
