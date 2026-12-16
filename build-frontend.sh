#!/bin/sh

set -eu

OUTPUT_DIR=/app/dist
RELEASES_TO_KEEP=10
RELEASES_DIR="${OUTPUT_DIR}/releases"

case "${RELEASES_TO_KEEP}" in
	''|*[!0-9]*)
		echo "RELEASES_TO_KEEP must be a positive integer." >&2
		exit 1
		;;
esac
if [ "${RELEASES_TO_KEEP}" -eq 0 ]; then
	echo "RELEASES_TO_KEEP must be a positive integer." >&2
	exit 1
fi

BUILD_DIR=$(mktemp -d)
STAGING_DIR=
RELEASE_ID=$(date -u +%s%N)
RELEASE_DIR="${RELEASES_DIR}/${RELEASE_ID}"

cleanup() {
	rm -rf "${BUILD_DIR}"
	if [ -n "${STAGING_DIR}" ]; then
		rm -rf "${STAGING_DIR}"
	fi
}
trap cleanup EXIT

mkdir -p "${RELEASES_DIR}"
STAGING_DIR=$(mktemp -d "${RELEASES_DIR}/.staging.XXXXXX")

VITE_ASSET_BASE="/releases/${RELEASE_ID}/" npm run build -- --outDir "${BUILD_DIR}" --emptyOutDir
cp -R "${BUILD_DIR}"/. "${STAGING_DIR}"/
mv "${STAGING_DIR}" "$RELEASE_DIR"
STAGING_DIR=

for release in "${RELEASES_DIR}"/[0-9]*; do
	[ -d "$release" ] || continue
	chmod -R a+rX "$release"
done

find "${RELEASE_DIR}" -mindepth 1 -maxdepth 1 ! -name index.html ! -name assets \
	-exec cp -R {} "${OUTPUT_DIR}/" \;
cp "${RELEASE_DIR}/index.html" "${OUTPUT_DIR}/index.html.tmp"
mv "${OUTPUT_DIR}/index.html.tmp" "${OUTPUT_DIR}/index.html"

find "${RELEASES_DIR}" -mindepth 1 -maxdepth 1 -type d -name '[0-9]*' -printf '%f\n' |
	sort -r |
	tail -n "+$((RELEASES_TO_KEEP + 1))" |
	while IFS= read -r old_release; do
		[ -z "$old_release" ] || rm -rf "${RELEASES_DIR}/$old_release"
	done

RELEASE_COUNT=$(find "${RELEASES_DIR}" -mindepth 1 -maxdepth 1 -type d -name '[0-9]*' | wc -l)
if [ "${RELEASE_COUNT}" -ge "${RELEASES_TO_KEEP}" ]; then
	rm -rf "${OUTPUT_DIR}/assets"
fi
