// Run with Swift on macOS. The URL stays on this machine.
import CoreImage
import Foundation

guard CommandLine.arguments.count == 3 else {
    fatalError("Usage: swift qr.swift <url> <output.png>")
}
let link = CommandLine.arguments[1]
let destination = URL(fileURLWithPath: CommandLine.arguments[2])
let qr = CIFilter(name: "CIQRCodeGenerator")!
qr.setValue(Data(link.utf8), forKey: "inputMessage")
qr.setValue("M", forKey: "inputCorrectionLevel")
let source = qr.outputImage!
let white = CIImage(color: .white).cropped(to: source.extent.insetBy(dx: -4, dy: -4))
let image = source.composited(over: white).transformed(by: CGAffineTransform(scaleX: 8, y: 8))
let context = CIContext(options: [.useSoftwareRenderer: true])
try context.writePNGRepresentation(of: image, to: destination, format: .RGBA8, colorSpace: CGColorSpaceCreateDeviceRGB())
