import AppKit
import Foundation

let text = CommandLine.arguments[1]
let size = CGFloat(Double(CommandLine.arguments[2])!)
let name = CommandLine.arguments[3] == "bold" ? "Georgia-Bold" : "Georgia"
let hex = CommandLine.arguments[4]
let out = CommandLine.arguments[5]

guard let font = NSFont(name: name, size: size) else {
    fputs("Missing font \(name)\n", stderr)
    exit(1)
}

func channel(_ pair: Substring) -> CGFloat {
    CGFloat(Int(pair, radix: 16)!) / 255
}

let color = NSColor(
    srgbRed: channel(hex.prefix(2)),
    green: channel(hex.dropFirst(2).prefix(2)),
    blue: channel(hex.dropFirst(4).prefix(2)),
    alpha: 1
)
let str = NSAttributedString(string: text, attributes: [
    .font: font,
    .foregroundColor: color,
])
let bounds = str.boundingRect(
    with: NSSize(width: 4000, height: 800),
    options: [.usesLineFragmentOrigin, .usesFontLeading]
)
let width = Int(ceil(bounds.width)) + 16
let height = Int(ceil(bounds.height)) + 16
let image = NSImage(size: NSSize(width: width, height: height))
image.lockFocus()
NSColor.clear.set()
NSRect(x: 0, y: 0, width: width, height: height).fill()
str.draw(
    with: NSRect(x: 8, y: 8, width: bounds.width + 4, height: bounds.height + 4),
    options: [.usesLineFragmentOrigin, .usesFontLeading]
)
image.unlockFocus()
guard
    let tiff = image.tiffRepresentation,
    let rep = NSBitmapImageRep(data: tiff),
    let png = rep.representation(using: .png, properties: [:])
else {
    fputs("Could not write text\n", stderr)
    exit(1)
}
try png.write(to: URL(fileURLWithPath: out))
