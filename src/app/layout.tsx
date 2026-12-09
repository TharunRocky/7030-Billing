import type { Metadata } from "next";import "./globals.css";
export const metadata:Metadata={title:"70/30 | Coffee and Healthy Eats",description:"70/30 shop billing and point of sale"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}