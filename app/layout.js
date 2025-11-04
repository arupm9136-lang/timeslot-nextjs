// app/layout.js
export const metadata = {
  title: 'NextJS Time Slot Booking',
  description: 'Frontend assignment for timezone booking calendar',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
