import { Trash } from "lucide-react"
import * as Dialog from "@radix-ui/react-dialog"
export function Bad({ dark }: { dark: boolean }) {
  return (
    <div className="bg-blue-500 p-7 text-sm rounded-2xl shadow-lg duration-300 dark:bg-black w-[317px]" style={{ color: "#ff0000" }}>
      <button onClick={() => {}}>OK</button>
      <h2>Title</h2>
      {/* vita-allow raw-element: native anchor for download attr, approved by @jacopo */}
      <a href="/file.csv" download>Download</a>
    </div>
  )
}
export function BadCopy() {
  return <Button label="Submit">Oops</Button>
}
export const OldWorld = () => <span className="size-4 animate-spin rounded-full" />
export const SharpTile = () => <div className="rounded-none bg-layer-1 p-3">Sharp</div>
export const Pitch = () => <p title="It's not just a dashboard, it&apos;s mission control">Powerful agents, seamlessly deployed</p>
// vita-allow hype: a partner's product is called Seamless, approved by @jacopo
export const Partner = () => <p>Seamless</p>
export const Stiff = () => <PopoverContent liquid={false}>Opens beside its button</PopoverContent>
export const Back = () => <Icon as={DoubleChevronLeft} />
