import Image, { type StaticImageData } from "next/image"
import { Plate } from "@/components/site/plate"
import avanade from "./companies/avanade.png"
import cesar from "./companies/cesar.png"
import hotglue from "./companies/hotglue.png"
import type { EntryId } from "./career"
import "./org-mark.css"

/**
 * Where she worked, as the stack draws a technology: the company's mark on a white plate. The
 * marks are each company's own favicon, from its site (CESAR's is 16px there, so its mark is cut
 * from the logo the same site serves). A place without one (the degrees) draws nothing.
 */
const MARKS: Partial<Record<EntryId, StaticImageData>> = { hotglue, cesar, avanade }

export function OrgMark({ id, size = 22 }: { id: EntryId; size?: number }) {
  const mark = MARKS[id]
  if (!mark) return null
  return (
    <span className="st-org-mark" style={{ width: size, height: size }} aria-hidden>
      <Plate>
        <Image src={mark} alt="" width={size * 2} sizes={`${size * 2}px`} />
      </Plate>
    </span>
  )
}
