<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:a="http://www.w3.org/2005/Atom">
  <xsl:output method="html" encoding="UTF-8"/>
  <xsl:template match="/a:feed">
    <html lang="zh-CN"><head><title><xsl:value-of select="a:title"/></title><link rel="stylesheet" href="/assets/atom.css"/></head>
    <body><main><h1><xsl:value-of select="a:title"/></h1><p><xsl:value-of select="a:subtitle"/></p>
    <xsl:for-each select="a:entry"><article><small><xsl:value-of select="substring(a:published,1,10)"/></small>
    <h2><a href="{a:link/@href}"><xsl:value-of select="a:title"/></a></h2><p><xsl:value-of select="a:summary"/></p></article></xsl:for-each>
    </main></body></html>
  </xsl:template>
</xsl:stylesheet>
