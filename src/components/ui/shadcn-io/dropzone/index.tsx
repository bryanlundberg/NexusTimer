'use client'

import { UploadGlyph } from '@/components/ui/glyph-icons'
import type { ChangeEvent, ComponentProps, DragEvent, ReactNode } from 'react'
import { createContext, useContext, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'

export type DropzoneAccept = Record<string, string[]>

type DropzoneContextType = {
  src?: File[]
  accept?: DropzoneAccept
  maxSize?: number
  minSize?: number
  maxFiles?: number
}

const renderBytes = (bytes: number) => {
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  let size = bytes
  let unitIndex = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }

  return `${size.toFixed(2)}${units[unitIndex]}`
}

const acceptAttribute = (accept?: DropzoneAccept) =>
  accept
    ? Object.entries(accept)
        .flatMap(([mime, extensions]) => [mime, ...extensions])
        .join(',')
    : undefined

const isAccepted = (file: File, accept?: DropzoneAccept) => {
  if (!accept) return true
  const name = file.name.toLowerCase()
  return Object.entries(accept).some(
    ([mime, extensions]) => file.type === mime || extensions.some((extension) => name.endsWith(extension.toLowerCase()))
  )
}

const validate = (files: File[], { accept, maxFiles, maxSize, minSize }: DropzoneContextType) => {
  if (maxFiles && files.length > maxFiles) return `Too many files, the limit is ${maxFiles}`
  for (const file of files) {
    if (!isAccepted(file, accept)) return `${file.name} has an unsupported file type`
    if (maxSize && file.size > maxSize) return `${file.name} is larger than ${renderBytes(maxSize)}`
    if (minSize && file.size < minSize) return `${file.name} is smaller than ${renderBytes(minSize)}`
  }
  return null
}

const DropzoneContext = createContext<DropzoneContextType | undefined>(undefined)

export type DropzoneProps = Omit<ComponentProps<typeof Button>, 'onDrop' | 'onError' | 'children'> & {
  accept?: DropzoneAccept
  maxFiles?: number
  maxSize?: number
  minSize?: number
  src?: File[]
  onDrop?: (files: File[]) => void
  onError?: (error: Error) => void
  children?: ReactNode
}

export const Dropzone = ({
  accept,
  maxFiles = 1,
  maxSize,
  minSize,
  onDrop,
  onError,
  disabled,
  src,
  className,
  children,
  ...props
}: DropzoneProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragActive, setIsDragActive] = useState(false)

  const handleFiles = (files: File[]) => {
    if (disabled || files.length === 0) return
    const error = validate(files, { accept, maxFiles, maxSize, minSize })
    if (error) {
      onError?.(new Error(error))
      return
    }
    onDrop?.(files)
  }

  const handleDragOver = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    if (!disabled) setIsDragActive(true)
  }

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsDragActive(false)
    handleFiles(Array.from(event.dataTransfer.files))
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFiles(Array.from(event.target.files ?? []))
    event.target.value = ''
  }

  return (
    <DropzoneContext.Provider key={JSON.stringify(src)} value={{ src, accept, maxSize, minSize, maxFiles }}>
      <Button
        className={cn(
          'relative h-auto w-full flex-col overflow-hidden p-8',
          isDragActive && 'outline-none ring-1 ring-ring',
          className
        )}
        disabled={disabled}
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragActive(false)}
        onDrop={handleDrop}
        {...props}
      >
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={acceptAttribute(accept)}
          multiple={maxFiles !== 1}
          disabled={disabled}
          onChange={handleChange}
        />
        {children}
      </Button>
    </DropzoneContext.Provider>
  )
}

const useDropzoneContext = () => {
  const context = useContext(DropzoneContext)

  if (!context) {
    throw new Error('useDropzoneContext must be used within a Dropzone')
  }

  return context
}

export type DropzoneContentProps = {
  children?: ReactNode
  className?: string
}

const maxLabelItems = 3

export const DropzoneContent = ({ children, className }: DropzoneContentProps) => {
  const { src } = useDropzoneContext()

  if (!src) {
    return null
  }

  if (children) {
    return children
  }

  return (
    <div className={cn('flex flex-col items-center justify-center', className)}>
      <div className="flex size-8 items-center justify-center bg-muted text-muted-foreground">
        <UploadGlyph size={16} />
      </div>
      <p className="my-2 w-full truncate font-medium text-sm">
        {src.length > maxLabelItems
          ? `${new Intl.ListFormat('en').format(
              src.slice(0, maxLabelItems).map((file) => file.name)
            )} and ${src.length - maxLabelItems} more`
          : new Intl.ListFormat('en').format(src.map((file) => file.name))}
      </p>
      <p className="w-full text-wrap text-muted-foreground text-xs">Drag and drop or click to replace</p>
    </div>
  )
}

export type DropzoneEmptyStateProps = {
  children?: ReactNode
  className?: string
}

export const DropzoneEmptyState = ({ children, className }: DropzoneEmptyStateProps) => {
  const { src, accept, maxSize, minSize, maxFiles } = useDropzoneContext()

  if (src) {
    return null
  }

  if (children) {
    return children
  }

  let caption = ''

  if (accept) {
    caption += 'Accepts '
    caption += new Intl.ListFormat('en').format(Object.keys(accept))
  }

  if (minSize && maxSize) {
    caption += ` between ${renderBytes(minSize)} and ${renderBytes(maxSize)}`
  } else if (minSize) {
    caption += ` at least ${renderBytes(minSize)}`
  } else if (maxSize) {
    caption += ` less than ${renderBytes(maxSize)}`
  }

  return (
    <div className={cn('flex flex-col items-center justify-center', className)}>
      <div className="flex size-8 items-center justify-center bg-muted text-muted-foreground">
        <UploadGlyph size={16} />
      </div>
      <p className="my-2 w-full truncate text-wrap font-medium text-sm">Upload {maxFiles === 1 ? 'a file' : 'files'}</p>
      <p className="w-full truncate text-wrap text-muted-foreground text-xs">Drag and drop or click to upload</p>
      {caption && <p className="text-wrap text-muted-foreground text-xs">{caption}.</p>}
    </div>
  )
}
