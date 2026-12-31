import {
	_Object,
	ListObjectsV2Command,
	ListObjectsV2Request,
	PutObjectCommand,
	S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export function getObjectPublicURL(
	object: _Object,
	s3Bucket: string,
	awsRegion: string,
) {
	return `https://${s3Bucket}.s3.${awsRegion}.amazonaws.com/${object.Key}`;
}

export function getS3Client(
	awsRegion: string,
	accessKeyId: string,
	secretAccessKey: string,
) {
	return new S3Client({
		region: awsRegion,
		credentials: {
			accessKeyId: accessKeyId,
			secretAccessKey: secretAccessKey,
		},
	});
}

export async function getPresignedUrl(
	fileName: string,
	contentType: string,
	client: S3Client,
	bucket: string,
	filePath?: string,
) {
	const command = new PutObjectCommand({
		Bucket: bucket,
		Key: `${filePath ? `${filePath}/` : ""}${fileName}`,
		ContentType: contentType,
	});
	return await getSignedUrl(client, command, { expiresIn: 3600 });
}

export async function getObjects(
	client: S3Client,
	bucket: string,
	region: string,
	prefix?: string,
) {
	const input: ListObjectsV2Request = {
		Bucket: bucket,
		Prefix: prefix,
	};
	const command = new ListObjectsV2Command(input);
	const objects = await client.send(command);
	if (!objects.Contents) throw new Error("Could not retrieve objects");
	return [
		...objects.Contents.map(object => ({
			objectUrl: getObjectPublicURL(object, bucket, region),
		})).filter(object =>
			prefix ? !object.objectUrl.endsWith(prefix) : true,
		),
	];
}
