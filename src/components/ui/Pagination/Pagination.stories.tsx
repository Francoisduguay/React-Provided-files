import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Pagination, type PaginationProps } from './Pagination'

function Controlled(args: PaginationProps) {
  const [page, setPage] = useState(args.page)
  return <Pagination {...args} page={page} onChange={(p) => { setPage(p); args.onChange(p) }} />
}

const meta = {
  title: 'UI/Pagination',
  component: Pagination,
  render: Controlled,
  args: { page: 0, totalPages: 5, onChange: fn() },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const FirstPage: Story = {}

export const MiddlePage: Story = { args: { page: 2 } }

export const LastPage: Story = { args: { page: 4 } }

/** Une seule page : rien n'est affiché. */
export const SinglePage: Story = { args: { totalPages: 1 } }
