import { DynamicCover } from './DynamicCover'

interface BookCoverProps {
  title: string
  author?: string
  className?: string
}

export function BookCover({ title, author, className }: BookCoverProps) {
  return <DynamicCover title={title} author={author} className={className} />
}
