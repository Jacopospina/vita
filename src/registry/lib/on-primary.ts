import * as React from "react"

/**
 * True inside a container painted in the primary (a person's chat bubble, a table's selection bar, a selected row in a
 * list group). The greys and the primary's own colours sink into that fill, so what sits on it turns to the primary's
 * foreground. Its own module, so a button can read it without importing the AI label that sets it.
 */
export const OnPrimaryContext = React.createContext(false)
