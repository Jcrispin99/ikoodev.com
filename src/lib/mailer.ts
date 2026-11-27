/** Opens the visitor's mail app. An object so tests can replace `open`. */
export const mailer = {
  open(url: string) {
    window.location.href = url
  },
}
