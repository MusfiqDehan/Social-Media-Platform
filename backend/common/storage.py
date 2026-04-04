from storages.backends.s3boto3 import S3Boto3Storage


class MediaS3Storage(S3Boto3Storage):
    location = "media"
    file_overwrite = False


class StaticS3Storage(S3Boto3Storage):
    location = "static"
    default_acl = "public-read"
