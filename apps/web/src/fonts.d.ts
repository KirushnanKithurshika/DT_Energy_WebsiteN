/** next.config.ts turns these imports into the address of the file. */
declare module "*.woff" {
  const url: string;
  export default url;
}
